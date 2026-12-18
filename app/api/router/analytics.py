
from datetime import datetime

from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy import select, func, case
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.security import get_current_user

from app.database.connection import get_db
from app.database.models import RoutingLog
from app.schemas.analytics import (
    AnalyticsResponse,
    RoutingHistoryResponse
)


router = APIRouter(
    prefix="/analytics",
    tags=["Analytics"]
)


# =====================================================
# 1. OVERALL ANALYTICS
# =====================================================

@router.get(
    "/",
    response_model=AnalyticsResponse
)
async def get_analytics(
    start_date: datetime | None = Query(default=None),
    end_date: datetime | None = Query(default=None),
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):

    # Validate timezone
    if start_date and start_date.tzinfo is None:
        raise HTTPException(
            status_code=422,
            detail="start_date must include a timezone."
        )

    if end_date and end_date.tzinfo is None:
        raise HTTPException(
            status_code=422,
            detail="end_date must include a timezone."
        )

    # Validate date range
    if start_date and end_date and start_date > end_date:
        raise HTTPException(
            status_code=422,
            detail="start_date cannot be later than end_date."
        )

    filters = []

    if start_date:
        filters.append(
            RoutingLog.created_at >= start_date
        )

    if end_date:
        filters.append(
            RoutingLog.created_at <= end_date
        )

    # -------------------------------------------------
    # Total request count
    # -------------------------------------------------

    total_requests_query = select(
        func.count(RoutingLog.id)
    ).where(*filters)

    total_requests = (
        await db.execute(total_requests_query)
    ).scalar_one()

    # -------------------------------------------------
    # Successful request count
    # -------------------------------------------------

    successful_requests_query = select(
        func.count(RoutingLog.id)
    ).where(
        func.lower(RoutingLog.status) == "success",
        *filters
    )

    successful_requests = (
        await db.execute(successful_requests_query)
    ).scalar_one()

    # -------------------------------------------------
    # Failed request count
    # -------------------------------------------------

    failed_requests_query = select(
        func.count(RoutingLog.id)
    ).where(
        func.lower(RoutingLog.status) == "failed",
        *filters
    )

    failed_requests = (
        await db.execute(failed_requests_query)
    ).scalar_one()

    # -------------------------------------------------
    # Failure rate
    # -------------------------------------------------

    failure_rate_percent = (
        round((failed_requests / total_requests) * 100, 2)
        if total_requests > 0
        else 0.0
    )

    # -------------------------------------------------
    # Overall metrics
    # -------------------------------------------------

    metrics_query = select(
        func.coalesce(
            func.sum(RoutingLog.total_tokens), 0
        ),
        func.coalesce(
            func.sum(RoutingLog.estimated_cost_usd), 0
        ),
        func.coalesce(
            func.sum(RoutingLog.estimated_cost_inr), 0
        ),
        func.coalesce(
            func.avg(RoutingLog.latency_ms), 0
        )
    ).where(*filters)

    metrics_result = await db.execute(metrics_query)

    (
        total_tokens,
        total_cost_usd,
        total_cost_inr,
        average_latency
    ) = metrics_result.one()

    # -------------------------------------------------
    # Provider-wise analytics
    # -------------------------------------------------

    provider_query = (
        select(
            RoutingLog.selected_provider,
            func.count(RoutingLog.id),
            func.sum(
                case(
                    (
                        func.lower(RoutingLog.status) == "success",
                        1
                    ),
                    else_=0
                )
            ),
            func.sum(
                case(
                    (
                        func.lower(RoutingLog.status) == "failed",
                        1
                    ),
                    else_=0
                )
            ),
            func.coalesce(
                func.sum(RoutingLog.total_tokens), 0
            ),
            func.coalesce(
                func.sum(RoutingLog.estimated_cost_usd), 0
            ),
            func.coalesce(
                func.sum(RoutingLog.estimated_cost_inr), 0
            ),
            func.coalesce(
                func.avg(RoutingLog.latency_ms), 0
            )
        )
        .where(*filters)
        .group_by(RoutingLog.selected_provider)
    )

    provider_result = await db.execute(provider_query)

    provider_analytics = []

    for row in provider_result.all():

        (
            provider,
            requests,
            provider_successful,
            provider_failed,
            tokens,
            cost_usd,
            cost_inr,
            latency
        ) = row

        provider_failure_rate = (
            round((provider_failed / requests) * 100, 2)
            if requests > 0
            else 0.0
        )

        provider_analytics.append({
            "provider": provider,
            "total_requests": requests,
            "successful_requests": provider_successful,
            "failed_requests": provider_failed,
            "failure_rate_percent": provider_failure_rate,
            "total_tokens": tokens,
            "total_cost_usd": float(cost_usd),
            "total_cost_inr": float(cost_inr),
            "average_latency_ms": round(
                float(latency), 2
            )
        })

    # -------------------------------------------------
    # Model-wise analytics
    # -------------------------------------------------

    model_query = (
        select(
            RoutingLog.selected_model,
            RoutingLog.selected_provider,
            func.count(RoutingLog.id),
            func.coalesce(
                func.sum(RoutingLog.total_tokens), 0
            ),
            func.coalesce(
                func.sum(RoutingLog.estimated_cost_usd), 0
            ),
            func.coalesce(
                func.sum(RoutingLog.estimated_cost_inr), 0
            ),
            func.coalesce(
                func.avg(RoutingLog.latency_ms), 0
            )
        )
        .where(*filters)
        .group_by(
            RoutingLog.selected_model,
            RoutingLog.selected_provider
        )
    )

    model_result = await db.execute(model_query)

    model_analytics = []

    for row in model_result.all():

        (
            model,
            provider,
            requests,
            tokens,
            cost_usd,
            cost_inr,
            latency
        ) = row

        model_analytics.append({
            "model": model,
            "provider": provider,
            "total_requests": requests,
            "total_tokens": tokens,
            "total_cost_usd": float(cost_usd),
            "total_cost_inr": float(cost_inr),
            "average_latency_ms": round(
                float(latency), 2
            )
        })

    # -------------------------------------------------
    # Successful vs failed breakdown
    # -------------------------------------------------

    successful_vs_failed = {
        "success": successful_requests,
        "failed": failed_requests
    }

    # -------------------------------------------------
    # Error message analytics
    # -------------------------------------------------

    error_query = (
        select(
            RoutingLog.error_message,
            func.count(RoutingLog.id).label("total_occurrences")
        )
        .where(
            func.lower(RoutingLog.status) == "failed",
            RoutingLog.error_message.is_not(None),
            *filters
        )
        .group_by(RoutingLog.error_message)
        .order_by(
            func.count(RoutingLog.id).desc()
        )
    )

    error_result = await db.execute(error_query)

    error_analytics = []

    for row in error_result.all():
        error_analytics.append({
            "error_message": row.error_message,
            "total_occurrences": row.total_occurrences
        })

    # -------------------------------------------------
    # Return analytics
    # -------------------------------------------------

    return {
        "status": "success",
        "message": "Analytics retrieved successfully",
        "tracking_status": "active",

        "metrics": {
            "total_requests": total_requests,
            "successful_requests": successful_requests,
            "failed_requests": failed_requests,
            "failure_rate_percent": failure_rate_percent,
            "total_tokens": total_tokens,
            "total_cost_usd": float(total_cost_usd),
            "total_cost_inr": float(total_cost_inr),
            "average_latency_ms": round(
                float(average_latency), 2
            )
        },

        "successful_vs_failed": successful_vs_failed,

        "provider_analytics": provider_analytics,

        "model_analytics": model_analytics,

        "error_analytics": error_analytics
    }


# =====================================================
# 2. ROUTING HISTORY WITH FILTERS AND PAGINATION
# =====================================================

@router.get(
    "/history",
    response_model=RoutingHistoryResponse
)
async def get_routing_history(
    limit: int = Query(default=10, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    start_date: datetime | None = Query(default=None),
    end_date: datetime | None = Query(default=None),
    provider: str | None = Query(default=None, min_length=1),
    model: str | None = Query(default=None, min_length=1),
    status: str | None = Query(default=None, min_length=1),
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):

    # Validate timezone
    if start_date and start_date.tzinfo is None:
        raise HTTPException(
            status_code=422,
            detail="start_date must include a timezone."
        )

    if end_date and end_date.tzinfo is None:
        raise HTTPException(
            status_code=422,
            detail="end_date must include a timezone."
        )

    # Validate date range
    if start_date and end_date and start_date > end_date:
        raise HTTPException(
            status_code=422,
            detail="start_date cannot be later than end_date."
        )

    # Build filters
    filters = []

    if provider:
        filters.append(
            func.lower(RoutingLog.selected_provider) == provider.lower()
        )

    if model:
        filters.append(
            RoutingLog.selected_model == model
        )

    if status:
        filters.append(
            func.lower(RoutingLog.status) == status.lower()
        )

    if start_date:
        filters.append(
            RoutingLog.created_at >= start_date
        )

    if end_date:
        filters.append(
            RoutingLog.created_at <= end_date
        )

    # Count matching records
    count_query = select(
        func.count(RoutingLog.id)
    ).where(*filters)

    total_records = (
        await db.execute(count_query)
    ).scalar_one()

    # Fetch paginated history
    history_query = (
        select(RoutingLog)
        .where(*filters)
        .order_by(
            RoutingLog.created_at.desc(),
            RoutingLog.id.desc()
        )
        .limit(limit)
        .offset(offset)
    )

    result = await db.execute(history_query)

    records = result.scalars().all()

    # Format history records
    history = []

    for record in records:
        history.append({
            "id": record.id,
            "request_id": record.request_id,
            "selected_provider": record.selected_provider,
            "selected_model": record.selected_model,
            "input_tokens": record.input_tokens,
            "output_tokens": record.output_tokens,
            "total_tokens": record.total_tokens,
            "estimated_cost_usd": (
                float(record.estimated_cost_usd)
                if record.estimated_cost_usd is not None
                else None
            ),
            "estimated_cost_inr": (
                float(record.estimated_cost_inr)
                if record.estimated_cost_inr is not None
                else None
            ),
            "latency_ms": record.latency_ms,
            "status": record.status,
            "error_message": record.error_message,
            "created_at": record.created_at
        })

    # Return history
    return {
        "status": "success",
        "total_records": total_records,
        "limit": limit,
        "offset": offset,
        "history": history
    }
