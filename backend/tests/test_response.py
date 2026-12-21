from app.schemas.response import RoutingResponse

result = RoutingResponse(
    status="success",
    request_id="req_001",
    selected_provider="gemini",
    selected_model="example-model",
    response="Machine learning is a subset of AI.",
    estimated_cost_usd=0.002,
    latency_ms=450.5,
    explanation="Selected based on task complexity and estimated cost."
)

print(result.model_dump())