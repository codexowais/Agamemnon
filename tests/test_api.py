from fastapi.testclient import TestClient

from aga.server import create_app


def test_api_requires_pairing_token(tmp_path):
    app = create_app(token='test-secret', roots=[tmp_path])
    with TestClient(app) as client:
        assert client.post('/api/sessions').status_code == 401
        assert client.post('/api/sessions', headers={'Authorization': 'Bearer wrong'}).status_code == 401
        response = client.post('/api/sessions', headers={'Authorization': 'Bearer test-secret'})
        assert response.status_code == 200
        assert response.json()['state'] == 'idle'


def test_rejects_cross_origin_and_blank_messages(tmp_path):
    with TestClient(create_app(token='test-secret', roots=[tmp_path])) as client:
        headers = {'Authorization': 'Bearer test-secret'}
        assert client.post('/api/sessions', headers={**headers, 'Origin': 'https://evil.example'}).status_code == 403
        sid = client.post('/api/sessions', headers=headers).json()['id']
        assert client.post(f'/api/sessions/{sid}/message', headers=headers, json={'text': '   '}).status_code == 422
        assert client.get('/api/sessions/nonexistent', headers=headers).status_code == 400


def test_sessions_are_distinct_and_cancel_is_visible(tmp_path):
    with TestClient(create_app(token='test-secret', roots=[tmp_path])) as client:
        headers = {'Authorization': 'Bearer test-secret'}
        one = client.post('/api/sessions', headers=headers).json()['id']
        two = client.post('/api/sessions', headers=headers).json()['id']
        client.post(f'/api/sessions/{one}/cancel', headers=headers)
        assert client.get(f'/api/sessions/{one}', headers=headers).json()['events']
        assert client.get(f'/api/sessions/{two}', headers=headers).json()['events'] == []


def test_audio_size_and_empty_upload_rejected(tmp_path):
    with TestClient(create_app(token='test-secret', roots=[tmp_path])) as client:
        headers = {'Authorization': 'Bearer test-secret', 'Content-Type': 'audio/webm'}
        assert client.post('/api/transcribe', headers=headers, content=b'').status_code == 400
        assert client.post('/api/transcribe', headers={**headers, 'Content-Length': '99999999'}, content=b'x').status_code == 413
