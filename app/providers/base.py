
from abc import ABC, abstractmethod
from typing import Any

from app.providers.schemas import ProviderResponse


class BaseLLMProvider(ABC):

    @abstractmethod
    async def generate(
        self,
        prompt: str,
        model: str,
        **kwargs: Any
    ) -> ProviderResponse:
        pass

    @abstractmethod
    async def health_check(self) -> bool:
        pass
