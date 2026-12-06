"""Exercise the live local model without performing desktop mutations."""
import asyncio
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from aga.engine import Engine, Ollama
from aga.tools import Toolset


async def main():
    engine = Engine(Ollama(), Toolset([Path.home() / 'Downloads']))
    session = engine.new_session()
    result = await engine.message(session.id, 'Tell me which windows are open on my desktop. Use your list_windows tool.')
    print('Read-only tool request:', result['state'])
    print('Tools used:', [e['text'] for e in result['events'] if e['kind'] == 'tool'])
    assert result['state'] == 'idle', result
    assert any(e['kind'] == 'tool' and e['text'] == 'list windows' and not isinstance(e.get('result'), dict) for e in result['events']), result
    session = engine.new_session()
    result = await engine.message(session.id, 'Open Notepad. Use the open_app tool now.')
    assert result['state'] == 'approval', result
    assert result['pending']['name'] == 'open_app', result
    result = await engine.approve(session.id, result['pending']['id'], False)
    assert result['state'] == 'idle', result
    print('Real model proposed action, respected approval boundary and handled denial.')


asyncio.run(main())
