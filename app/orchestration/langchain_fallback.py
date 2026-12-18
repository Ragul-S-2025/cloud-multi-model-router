
from langchain_core.runnables import RunnableLambda

from app.core.exceptions import ProviderError
from app.providers.service import provider_service
from app.providers.catalog import get_models_by_provider
from app.providers.pricing import estimate_cost


def create_provider_runnable(
    provider_name: str,
    max_output_tokens: int = 512,
    max_cost_usd: float = None,
    estimated_input_tokens: int = None
):

    models = get_models_by_provider(provider_name)

    if not models:
        raise ValueError(
            f"No models configured for provider: {provider_name}"
        )

    model_id = models[0]["model_id"]

    async def invoke_provider(prompt: str):

        if max_cost_usd is not None:
            if estimated_input_tokens is None:
                raise ValueError(
                    "Input token estimate is required for budget routing."
                )

            estimated_cost = estimate_cost(
                model=model_id,
                input_tokens=estimated_input_tokens,
                output_tokens=max_output_tokens
            )

            if (
                estimated_cost is None
                or estimated_cost["estimated_cost_usd"] > max_cost_usd
            ):
                raise ProviderError(
                    f"Provider '{provider_name}' exceeds the request budget."
                )

        result = await provider_service.generate_response(
            provider_name=provider_name,
            model=model_id,
            prompt=prompt,
            max_tokens=max_output_tokens
        )

        return {
            "response": result.text,
            "provider": provider_name,
            "model": model_id,
            "input_tokens": result.input_tokens,
            "output_tokens": result.output_tokens,
            "total_tokens": result.total_tokens
        }

    return RunnableLambda(invoke_provider)


def create_fallback_chain(
    primary_provider: str,
    max_output_tokens: int = 512,
    max_cost_usd: float = None,
    estimated_input_tokens: int = None
):

    fallback_map = {
        "gemini": "openrouter",
        "openrouter": "gemini"
    }

    fallback_provider = fallback_map.get(primary_provider)

    if fallback_provider is None:
        raise ValueError(
            f"Unsupported primary provider: {primary_provider}"
        )

    primary = create_provider_runnable(
        primary_provider,
        max_output_tokens,
        max_cost_usd,
        estimated_input_tokens
    )

    fallback = create_provider_runnable(
        fallback_provider,
        max_output_tokens,
        max_cost_usd,
        estimated_input_tokens
    )

    return primary.with_fallbacks([fallback])
