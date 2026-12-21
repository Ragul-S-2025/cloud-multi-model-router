
from typing import Dict, List

from app.providers.pricing import get_model_pricing


MODEL_CATALOG: Dict[str, List[dict]] = {

    "gemini": [
        {
            "model_id": "gemini-3.5-flash-lite",
            "provider": "gemini",
            "display_name": "Gemini 3.5 Flash Lite",
            "capabilities": ["text", "reasoning"],
            "status": "configured"
        }
    ],

    "openrouter": [
        {
            "model_id": "openai/gpt-4o-mini",
            "provider": "openrouter",
            "display_name": "GPT-4o Mini",
            "capabilities": ["text", "reasoning"],
            "status": "configured"
        }
    ]
}


def get_all_models() -> List[dict]:
    """Return all registered models with pricing information."""

    return [
        model
        for models in MODEL_CATALOG.values()
        for model in models
    ]


def get_models_by_provider(provider_name: str) -> List[dict]:
    """Return models belonging to a provider."""

    return MODEL_CATALOG.get(provider_name.lower(), [])


def get_model(model_id: str):
    """Find a model by its model ID."""

    for models in MODEL_CATALOG.values():
        for model in models:
            if model["model_id"] == model_id:
                return model

    return None


def get_model_with_pricing(model_id: str):
    """Return model details combined with centralized pricing."""

    model = get_model(model_id)

    if model is None:
        return None

    pricing = get_model_pricing(model_id)

    if pricing is None:
        return None

    return {
        **model,
        "input_cost_per_1m": pricing["input_price_per_million"],
        "output_cost_per_1m": pricing["output_price_per_million"]
    }
