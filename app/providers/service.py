
from typing import Any

from app.core.exceptions import ProviderError
from app.providers.registry import provider_registry
from app.providers.schemas import ProviderResponse


class ProviderService:

    async def generate_response(
        self,
        provider_name: str,
        model: str,
        prompt: str,
        **kwargs: Any
    ) -> ProviderResponse:

        provider = provider_registry.get_provider(provider_name)

        try:
            result = await provider.generate(
                prompt=prompt,
                model=model,
                **kwargs
            )

            # Support providers that still return plain strings.
            if isinstance(result, str):
                return ProviderResponse(text=result)

            if isinstance(result, ProviderResponse):
                return result

            raise ProviderError(
                f"Provider '{provider_name}' returned an unsupported response type."
            )

        except ProviderError:
            raise

        except Exception as exc:
            raise ProviderError(
                f"Unexpected error from provider '{provider_name}'."
            ) from exc


provider_service = ProviderService()
