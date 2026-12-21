import asyncio

from app.database.connection import AsyncSessionLocal
from app.database.repositories.routing_log_repository import save_routing_log
from app.schemas.response import RoutingResponse


async def main():

    result = RoutingResponse(
        status="success",
        request_id="test-database-log-001",
        selected_provider="openrouter",
        selected_model="openai/gpt-4o-mini",
        input_tokens=100,
        output_tokens=50,
        total_tokens=150,
        estimated_cost_usd=0.000045,
        estimated_cost_inr=0.00416385,
        latency_ms=850.0,
        explanation="Database logging test"
    )

    async with AsyncSessionLocal() as db:
        log = await save_routing_log(db, result)

        print("Database logging successful")
        print("Log ID:", log.id)
        print("Request ID:", log.request_id)
        print("Provider:", log.selected_provider)
        print("Model:", log.selected_model)


if __name__ == "__main__":
    asyncio.run(main())