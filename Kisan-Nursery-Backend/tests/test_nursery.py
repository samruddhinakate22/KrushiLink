import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_list_nurseries():
    response = client.get("/api/nurseries")
    assert response.status_code in (200, 404)
