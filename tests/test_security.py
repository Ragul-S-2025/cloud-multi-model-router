
from unittest.mock import MagicMock

import httpx
import pytest
from fastapi import HTTPException
from fastapi.security import HTTPAuthorizationCredentials

from app.core import security


class MockAsyncClient:

    def __init__(self, response=None, exception=None, **kwargs):
        self.response = response
        self.exception = exception

    async def __aenter__(self):
        return self

    async def __aexit__(self, exc_type, exc_value, traceback):
        return False

    async def get(self, url, headers):
        if self.exception:
            raise self.exception

        return self.response


def create_credentials(token="test-access-token"):
    return HTTPAuthorizationCredentials(
        scheme="Bearer",
        credentials=token
    )


@pytest.mark.asyncio
async def test_missing_token_returns_401():

    with pytest.raises(HTTPException) as exc_info:
        await security.get_current_user(credentials=None)

    assert exc_info.value.status_code == 401


@pytest.mark.asyncio
async def test_invalid_token_returns_401(monkeypatch):

    response = MagicMock()
    response.status_code = 401

    monkeypatch.setattr(
        security.httpx,
        "AsyncClient",
        lambda **kwargs: MockAsyncClient(response=response)
    )

    with pytest.raises(HTTPException) as exc_info:
        await security.get_current_user(
            credentials=create_credentials()
        )

    assert exc_info.value.status_code == 401


@pytest.mark.asyncio
async def test_valid_token_returns_user(monkeypatch):

    response = MagicMock()
    response.status_code = 200
    response.json.return_value = {
        "id": "test-user-123",
        "email": "test@example.com"
    }

    monkeypatch.setattr(
        security.httpx,
        "AsyncClient",
        lambda **kwargs: MockAsyncClient(response=response)
    )

    user = await security.get_current_user(
        credentials=create_credentials()
    )

    assert user["id"] == "test-user-123"
    assert user["email"] == "test@example.com"


@pytest.mark.asyncio
async def test_supabase_timeout_returns_503(monkeypatch):

    monkeypatch.setattr(
        security.httpx,
        "AsyncClient",
        lambda **kwargs: MockAsyncClient(
            exception=httpx.TimeoutException("Request timed out")
        )
    )

    with pytest.raises(HTTPException) as exc_info:
        await security.get_current_user(
            credentials=create_credentials()
        )

    assert exc_info.value.status_code == 503


@pytest.mark.asyncio
async def test_supabase_connection_error_returns_503(monkeypatch):

    monkeypatch.setattr(
        security.httpx,
        "AsyncClient",
        lambda **kwargs: MockAsyncClient(
            exception=httpx.ConnectError("Connection failed")
        )
    )

    with pytest.raises(HTTPException) as exc_info:
        await security.get_current_user(
            credentials=create_credentials()
        )

    assert exc_info.value.status_code == 503
