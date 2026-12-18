
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.router.engine import model_router
from app.core.exceptions import ModelRoutingError
from app.core.security import get_current_user
from app.schemas.request import RoutingRequest
from app.schemas.response import RoutingResponse

from app.database.connection import get_db
from app.database.repositories.routing_log_repository import save_routing_log


router = APIRouter(
    prefix="/router",
    tags=["Model Router"]
)


@router.post(
    "/route",
    response_model=RoutingResponse
)
async def route_request(
    request: RoutingRequest,
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    try:
        result = await model_router.route(request)

        await save_routing_log(db, result)

        return result

    except ModelRoutingError as exc:

        failed_result = RoutingResponse(
            status="failed",
            request_id=exc.request_id,
            selected_provider=exc.selected_provider,
            selected_model=exc.selected_model,
            latency_ms=exc.latency_ms
        )

        try:
            await save_routing_log(
                db,
                failed_result,
                error_message=str(exc)[:1000]
            )

        except Exception as db_exc:
            raise HTTPException(
                status_code=500,
                detail=(
                    "Routing failed and failure logging also failed. "
                    f"Logging error: {str(db_exc)}"
                )
            ) from db_exc

        raise HTTPException(
            status_code=502,
            detail=str(exc)
        ) from exc
