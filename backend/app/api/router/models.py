
from fastapi import APIRouter

from app.providers.catalog import (
    get_all_models,
    get_models_by_provider
)

router = APIRouter(
    prefix="/models",
    tags=["Models"]
)


@router.get("/")
async def get_available_models():

    models = get_all_models()

    return {
        "status": "success",
        "total_models": len(models),
        "total_providers": 2,
        "providers": [
            {
                "name": "Gemini",
                "provider": "Google"
            },
            {
                "name": "OpenRouter",
                "provider": "OpenRouter"
            }
        ],
        "models": models
    }


@router.get("/{provider_name}")
async def get_provider_models(provider_name: str):

    models = get_models_by_provider(provider_name)

    if not models:
        return {
            "status": "error",
            "message": f"No models found for provider: {provider_name}",
            "models": []
        }

    return {
        "status": "success",
        "provider": provider_name,
        "total_models": len(models),
        "models": models
    }
