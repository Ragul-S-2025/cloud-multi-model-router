
import pytest

from fastapi.testclient import TestClient

from app.main import app
from app.core.security import get_current_user
from app.database.connection import get_db


async def override_get_db():
    yield None


@pytest.fixture
def client():

    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()


def test_router_endpoint_rejects_missing_token(client):

    response = client.post(
        "/api/v1/router/route",
        json={
        "prompt": "Test authentication"
    }
)

    assert response.status_code == 401


def test_analytics_endpoint_rejects_missing_token(client):

    response = client.get(
        "/api/v1/analytics/"
    )

    assert response.status_code == 401


def test_history_endpoint_rejects_missing_token(client):

    response = client.get(
        "/api/v1/analytics/history"
    )

    assert response.status_code == 401
