
from datetime import datetime, timezone
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock
from app.core.security import get_current_user

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.database.connection import get_db

async def override_get_current_user():
    return {
        "id": "test-user-123",
        "email": "test@example.com"
    }


@pytest.fixture
def client():
    mock_db = AsyncMock()

    async def override_get_db():
        yield mock_db

    app.dependency_overrides[get_db] = override_get_db
    app.dependency_overrides[get_current_user] = (
        override_get_current_user
    )

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()


@pytest.fixture
def analytics_client():
    mock_db = AsyncMock()

    async def override_get_db():
        yield mock_db

    app.dependency_overrides[get_db] = override_get_db
    app.dependency_overrides[get_current_user] = (
        override_get_current_user
    )

    with TestClient(app) as test_client:
        yield test_client, mock_db

    app.dependency_overrides.clear()


def test_analytics_rejects_timezone_naive_start_date(client):
    response = client.get(
        "/api/v1/analytics/",
        params={"start_date": "2026-12-16T10:00:00"}
    )

    assert response.status_code == 422
    assert "start_date must include a timezone" in response.json()["detail"]


def test_analytics_rejects_invalid_date_range(client):
    response = client.get(
        "/api/v1/analytics/",
        params={
            "start_date": "2026-12-17T10:00:00+00:00",
            "end_date": "2026-12-16T10:00:00+00:00"
        }
    )

    assert response.status_code == 422
    assert "start_date cannot be later than end_date" in response.json()["detail"]


def test_history_rejects_invalid_limit(client):
    response = client.get(
        "/api/v1/analytics/history",
        params={"limit": 101}
    )

    assert response.status_code == 422


def test_history_rejects_invalid_offset(client):
    response = client.get(
        "/api/v1/analytics/history",
        params={"offset": -1}
    )

    assert response.status_code == 422


def test_failure_analytics_calculations(analytics_client):
    client, mock_db = analytics_client

    def make_result(scalar=None, one=None, rows=None):
        result = MagicMock()
        result.scalar_one.return_value = scalar
        result.one.return_value = one
        result.all.return_value = rows or []
        return result

    mock_db.execute.side_effect = [
        # Total requests
        make_result(scalar=3),

        # Successful requests
        make_result(scalar=2),

        # Failed requests
        make_result(scalar=1),

        # Overall metrics
        make_result(
            one=(366, 0.0001674, 0.015489522, 1579.81)
        ),

        # Provider analytics
        make_result(
            rows=[
                (
                    "openrouter", 2, 2, 0,
                    366, 0.0001674, 0.015489522, 2369.61
                ),
                (
                    None, 1, 0, 1,
                    0, 0, 0, 0.21
                )
            ]
        ),

        # Model analytics: exactly seven values per row
        make_result(
            rows=[
                (
                    "openai/gpt-4o-mini", "openrouter",
                    2, 366, 0.0001674, 0.015489522, 2369.61
                ),
                (
                    None, None, 1, 0, 0, 0, 0
                )
            ]
        ),

        # Error analytics
        make_result(
            rows=[
                SimpleNamespace(
                    error_message=(
                        "No configured model fits the requested budget."
                    ),
                    total_occurrences=1
                )
            ]
        )
    ]

    response = client.get("/api/v1/analytics/")

    assert response.status_code == 200

    data = response.json()

    # Overall metrics
    assert data["metrics"]["total_requests"] == 3
    assert data["metrics"]["successful_requests"] == 2
    assert data["metrics"]["failed_requests"] == 1
    assert data["metrics"]["failure_rate_percent"] == 33.33

    # Success/failure breakdown
    assert data["successful_vs_failed"] == {
        "success": 2,
        "failed": 1
    }

    # Provider failure rate
    failed_provider = next(
        item for item in data["provider_analytics"]
        if item["provider"] is None
    )

    assert failed_provider["failed_requests"] == 1
    assert failed_provider["failure_rate_percent"] == 100.0

    # Model analytics
    assert len(data["model_analytics"]) == 2

    # Error aggregation
    assert len(data["error_analytics"]) == 1
    assert data["error_analytics"][0]["total_occurrences"] == 1
    assert (
        data["error_analytics"][0]["error_message"]
        == "No configured model fits the requested budget."
    )



def test_history_returns_failed_record_with_error_message(analytics_client):
    client, mock_db = analytics_client

    failed_record = SimpleNamespace(
        id=3,
        request_id="test-failed-request",
        selected_provider=None,
        selected_model=None,
        input_tokens=None,
        output_tokens=None,
        total_tokens=None,
        estimated_cost_usd=None,
        estimated_cost_inr=None,
        latency_ms=0.21,
        status="failed",
        error_message="Model budget exceeded",
        created_at=datetime(
            2026, 12, 16, 6, 45, 45, tzinfo=timezone.utc
        )
    )

    count_result = MagicMock()
    count_result.scalar_one.return_value = 1

    history_result = MagicMock()
    history_result.scalars.return_value.all.return_value = [
        failed_record
    ]

    mock_db.execute.side_effect = [
        count_result,
        history_result
    ]

    response = client.get(
        "/api/v1/analytics/history",
        params={"status": "FAILED"}
    )

    assert response.status_code == 200

    data = response.json()

    assert data["total_records"] == 1
    assert data["limit"] == 10
    assert data["offset"] == 0
    assert len(data["history"]) == 1

    record = data["history"][0]

    assert record["request_id"] == "test-failed-request"
    assert record["status"] == "failed"
    assert record["error_message"] == "Model budget exceeded"
    assert record["selected_provider"] is None


def test_history_returns_empty_results(analytics_client):
    client, mock_db = analytics_client

    count_result = MagicMock()
    count_result.scalar_one.return_value = 0

    history_result = MagicMock()
    history_result.scalars.return_value.all.return_value = []

    mock_db.execute.side_effect = [
        count_result,
        history_result
    ]

    response = client.get(
        "/api/v1/analytics/history",
        params={
            "provider": "openrouter",
            "limit": 5,
            "offset": 10
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert data["total_records"] == 0
    assert data["limit"] == 5
    assert data["offset"] == 10
    assert data["history"] == []
