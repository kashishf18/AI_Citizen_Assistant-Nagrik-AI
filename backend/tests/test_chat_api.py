import os
import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.core.config import settings

settings.GEMINI_API_KEY = "dummy_key"

client = TestClient(app)

pytestmark = pytest.mark.skipif(
    not os.path.exists(settings.CHROMA_PERSIST_DIR),
    reason="ChromaDB index not found."
)

def test_chat_valid_query():
    response = client.post("/api/chat", json={
        "message": "What is the PM-KISAN scheme?",
        "language": "en"
    })
    
    assert response.status_code == 200
    data = response.json()
    
    assert data["abstained"] is False
    assert data["language"] == "en"
    assert "answer" in data
    assert len(data["sources"]) > 0
    
    source = data["sources"][0]
    assert "document" in source
    assert "page" in source
    assert "confidence" in source
    assert isinstance(source["confidence"], float)
    assert 0.0 <= source["confidence"] <= 1.0
    
from unittest.mock import patch

@patch("app.api.chat.rerank")
def test_chat_abstain_query(mock_rerank):
    mock_rerank.return_value = {
        "chunks": [],
        "abstained": True,
        "confidence": "low",
        "top_score": 0.0
    }
    response = client.post("/api/chat", json={
        "message": "How to make a paper airplane?",
        "language": "en"
    })
    
    assert response.status_code == 200
    data = response.json()
    
    assert data["abstained"] is True
    assert len(data["sources"]) == 0
    assert data["confidence"] == "low"
    assert "I could not find" in data["answer"]

def test_chat_auto_detect_hindi():
    response = client.post("/api/chat", json={
        "message": "आयुष्मान भारत योजना क्या है?"
    })
    
    assert response.status_code == 200
    data = response.json()
    
    assert data["abstained"] is False
    assert data["language"] == "hi"
    assert len(data["sources"]) > 0
