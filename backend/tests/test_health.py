"""
tests/test_health.py — Phase 1 smoke tests.

Uses FastAPI's TestClient (backed by httpx) to verify the two bootstrapped
endpoints work correctly without spinning up a real server.
"""

import pytest
from fastapi.testclient import TestClient

from app.main import app

# A single TestClient instance reused across tests in this module
client = TestClient(app)


class TestHealthEndpoint:
    """Tests for GET /api/health"""

    def test_health_returns_200(self):
        """Health check must respond with HTTP 200."""
        response = client.get("/api/health")
        assert response.status_code == 200, (
            f"Expected 200, got {response.status_code}. Body: {response.text}"
        )

    def test_health_returns_expected_json(self):
        """Health check must return the exact JSON contract."""
        response = client.get("/api/health")
        data = response.json()
        assert data == {
            "status": "ok",
            "service": "ai-citizen-assistant-backend",
        }, f"Unexpected response body: {data}"

    def test_health_content_type_is_json(self):
        """Response Content-Type must be application/json."""
        response = client.get("/api/health")
        assert "application/json" in response.headers.get("content-type", "")


class TestRootEndpoint:
    """Tests for GET /"""

    def test_root_returns_200(self):
        """Root endpoint must respond with HTTP 200."""
        response = client.get("/")
        assert response.status_code == 200

    def test_root_contains_required_keys(self):
        """Root response must include expected metadata keys."""
        response = client.get("/")
        data = response.json()
        for key in ("name", "version", "environment", "docs", "health"):
            assert key in data, f"Missing key '{key}' in root response: {data}"

    def test_root_health_link_is_correct(self):
        """Root response must point health link to /api/health."""
        response = client.get("/")
        assert response.json()["health"] == "/api/health"
