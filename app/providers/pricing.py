
# Standard paid-tier pricing in USD per 1 million tokens.
# Prices and exchange rates are configurable assumptions.

USD_TO_INR = 92.53

MODEL_PRICING = {
    "gemini-3.5-flash-lite": {
        "provider": "gemini",
        "input_price_per_million": 0.30,
        "output_price_per_million": 2.50,
    },
    "openai/gpt-4o-mini": {
        "provider": "openrouter",
        "input_price_per_million": 0.15,
        "output_price_per_million": 0.60,
    },
}


def get_model_pricing(model: str):
    return MODEL_PRICING.get(model)


def convert_usd_to_inr(amount_usd: float) -> float:
    return round(amount_usd * USD_TO_INR, 10)


def estimate_cost(
    model: str,
    input_tokens: int,
    output_tokens: int
):
    """Estimate model cost before making an API request."""

    pricing = get_model_pricing(model)

    if pricing is None:
        return None

    if input_tokens is None or output_tokens is None:
        return None

    if input_tokens < 0 or output_tokens < 0:
        raise ValueError("Token counts cannot be negative.")

    input_cost = (
        input_tokens
        * pricing["input_price_per_million"]
        / 1_000_000
    )

    output_cost = (
        output_tokens
        * pricing["output_price_per_million"]
        / 1_000_000
    )

    total_cost_usd = input_cost + output_cost

    return {
        "estimated_cost_usd": round(total_cost_usd, 10),
        "estimated_cost_inr": convert_usd_to_inr(total_cost_usd)
    }


def calculate_cost(
    model: str,
    input_tokens: int,
    output_tokens: int
):
    """Calculate estimated cost using actual provider token usage."""

    return estimate_cost(
        model=model,
        input_tokens=input_tokens,
        output_tokens=output_tokens
    )
