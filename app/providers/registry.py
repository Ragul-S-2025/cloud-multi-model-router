
from typing import Dict

from app.providers.base import BaseLLMProvider
from app.providers.gemini import GeminiProvider
from app.providers.openrouter import OpenRouterProvider


class ProviderRegistry:
    """
    Central registry for managing LLM providers.
    """

    def __init__(self):
        self._providers: Dict[str, BaseLLMProvider] = {
            "gemini": GeminiProvider(),
            "openrouter": OpenRouterProvider()
        }

    def get_provider(self, provider_name: str) -> BaseLLMProvider:
        """
        Retrieve a provider by its name.
        """

        provider_name = provider_name.lower()

        provider = self._providers.get(provider_name)

        if provider is None:
            raise ValueError(
                f"Unsupported provider: {provider_name}"
            )

        return provider

    def get_all_providers(self) -> Dict[str, BaseLLMProvider]:
        """
        Return all registered providers.
        """

        return self._providers

    def register_provider(
        self,
        provider_name: str,
        provider: BaseLLMProvider
    ) -> None:
        """
        Register a new provider.
        """

        self._providers[provider_name.lower()] = provider


# Shared registry instance
provider_registry = ProviderRegistry()
