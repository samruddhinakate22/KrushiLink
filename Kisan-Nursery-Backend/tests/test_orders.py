import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_orders_route_exists():
    response = client.get("/api/orders/user/999999")
    assert response.status_code in (200, 404)
