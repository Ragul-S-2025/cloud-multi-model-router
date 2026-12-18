
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.models import RoutingLog
from app.schemas.response import RoutingResponse


async def save_routing_log(
    db: AsyncSession,
    result: RoutingResponse,
    error_message: str | None = None
):
    if not result.request_id:
        raise ValueError(
            "Request ID is required to save routing logs."
        )

    log = RoutingLog(
        request_id=result.request_id,
        selected_provider=result.selected_provider,
        selected_model=result.selected_model,
        input_tokens=result.input_tokens,
        output_tokens=result.output_tokens,
        total_tokens=result.total_tokens,
        estimated_cost_usd=result.estimated_cost_usd,
        estimated_cost_inr=result.estimated_cost_inr,
        latency_ms=result.latency_ms,
        status=result.status,
        error_message=error_message
    )

    try:
        db.add(log)
        await db.commit()
        await db.refresh(log)

        return log

    except Exception:
        await db.rollback()
        raise
