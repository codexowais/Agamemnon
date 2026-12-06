import os
import secrets
from pathlib import Path

import httpx
from fastapi import APIRouter, Depends, FastAPI, HTTPException, Request
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field, field_validator
from starlette.concurrency import run_in_threadpool

from aga.engine import Engine, Ollama
from aga.tools import Toolset
from aga.voice import Voice

BASE = Path(__file__).resolve().parent.parent
DATA = BASE / '.aga'


class Message(BaseModel):
    text: str = Field(min_length=1, max_length=8000)

    @field_validator('text')
    @classmethod
    def nonblank(cls, text):
        if not text.strip():
            raise ValueError('Message cannot be blank')
        return text.strip()


class Approval(BaseModel):
    id: str = Field(min_length=1, max_length=100)
    allow: bool


def local_token():
    DATA.mkdir(exist_ok=True)
    path = DATA / 'token'
    if not path.exists():
        path.write_text(secrets.token_urlsafe(32), encoding='utf-8')
    return path.read_text(encoding='utf-8').strip()


def create_app(token=None, roots=None, model=None):
    token = token or os.environ.get('AGA_TOKEN') or local_token()
    if roots is None:
        configured = os.environ.get('AGA_FOLDERS')
        roots = configured.split(os.pathsep) if configured else [Path.home() / 'Downloads', Path.home() / 'Documents']
    model = model or Ollama(os.environ.get('AGA_MODEL', 'qwen3:4b'))
    engine = Engine(model, Toolset(roots))
    voice = Voice(DATA / 'models' / 'whisper-base')
    app = FastAPI(title='Agamemnon', docs_url=None, redoc_url=None, openapi_url=None)
    app.state.engine = engine

    @app.middleware('http')
    async def boundaries(request, call_next):
        origin = request.headers.get('origin')
        expected = f'{request.url.scheme}://{request.headers.get("host", "")}'
        if origin and origin != expected:
            return JSONResponse({'detail': 'Cross-origin requests are not allowed'}, status_code=403)
        response = await call_next(request)
        response.headers['Cache-Control'] = 'no-store'
        response.headers['X-Content-Type-Options'] = 'nosniff'
        response.headers['Referrer-Policy'] = 'no-referrer'
        response.headers['Content-Security-Policy'] = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; media-src 'self' blob:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'"
        return response

    async def authorize(request: Request):
        supplied = request.headers.get('authorization', '')
        if not secrets.compare_digest(supplied.encode(), ('Bearer ' + token).encode()):
            raise HTTPException(401, 'Pair this device using the token shown by start.ps1')

    @app.exception_handler(ValueError)
    async def invalid(request, exc):
        return JSONResponse({'detail': str(exc)}, status_code=400)

    api = APIRouter(prefix='/api', dependencies=[Depends(authorize)])

    @api.get('/status')
    async def status():
        ready, names = False, []
        try:
            async with httpx.AsyncClient(timeout=3, trust_env=False) as client:
                response = await client.get('http://127.0.0.1:11434/api/tags')
                response.raise_for_status()
                names = [m['name'] for m in response.json()['models']]
                ready = getattr(model, 'model', '') in names
        except (httpx.HTTPError, ValueError, KeyError):
            pass
        return {'name': 'Agamemnon', 'short_name': 'Aga', 'model': getattr(model, 'model', 'test'), 'model_ready': ready, 'available_models': names, 'voice_ready': (voice.path / 'model.bin').exists(), 'folders': [str(p) for p in engine.tools.roots]}

    @api.post('/sessions')
    async def new_session():
        return engine.view(engine.new_session())

    @api.get('/sessions/{sid}')
    async def get_session(sid: str):
        return engine.view(engine.get(sid))

    @api.post('/sessions/{sid}/message')
    async def message(sid: str, body: Message):
        return await engine.message(sid, body.text)

    @api.post('/sessions/{sid}/approve')
    async def approve(sid: str, body: Approval):
        return await engine.approve(sid, body.id, body.allow)

    @api.post('/sessions/{sid}/cancel')
    async def cancel(sid: str):
        return engine.cancel(sid)

    @api.post('/transcribe')
    async def transcribe(request: Request):
        maximum = 12 * 1024 * 1024
        length = request.headers.get('content-length', '0')
        if not length.isdigit():
            raise HTTPException(400, 'Invalid content length')
        if int(length) > maximum:
            raise HTTPException(413, 'Recording exceeds 12 MB')
        audio = bytearray()
        async for chunk in request.stream():
            audio.extend(chunk)
            if len(audio) > maximum:
                raise HTTPException(413, 'Recording exceeds 12 MB')
        if not audio:
            raise HTTPException(400, 'Recording is empty')
        try:
            text = await run_in_threadpool(voice.transcribe, bytes(audio))
        except Exception as exc:
            raise HTTPException(400, 'Transcription failed: ' + str(exc)) from exc
        return {'text': text}

    app.include_router(api)
    web = BASE / 'web'
    web.mkdir(exist_ok=True)
    app.mount('/assets', StaticFiles(directory=web), name='assets')

    @app.get('/')
    async def index():
        return FileResponse(web / 'index.html')

    return app
