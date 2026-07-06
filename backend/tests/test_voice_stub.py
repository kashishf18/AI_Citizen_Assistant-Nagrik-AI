from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_voice_transcribe_stub():
    response = client.post(
        "/api/voice/transcribe",
        files={"audio": ("test.wav", b"dummy audio content", "audio/wav")}
    )
    assert response.status_code == 501
    assert "Server-side transcription not yet implemented" in response.json()["detail"]

def test_voice_synthesize_stub():
    response = client.post(
        "/api/voice/synthesize",
        json={"text": "Hello world", "language": "en"}
    )
    assert response.status_code == 501
    assert "Server-side speech synthesis not yet implemented" in response.json()["detail"]
