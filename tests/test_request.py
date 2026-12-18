from app.schemas.request import RoutingRequest

request = RoutingRequest(
    prompt="Explain machine learning",
    preferred_provider="gemini",
    max_cost_usd=0.05,
    explain=True
)

print(request.model_dump())