
import httpx

from app.core.config import settings
from app.core.exceptions import ProviderError
from app.providers.base import BaseLLMProvider
from app.providers.schemas import ProviderResponse


class OpenRouterProvider(BaseLLMProvider):

    BASE_URL = "https://openrouter.ai/api/v1/chat/completions"

    async def generate(
        self,
        prompt: str,
        model: str,
        **kwargs
    ) -> ProviderResponse:

        if not settings.OPENROUTER_API_KEY:
            raise ProviderError(
                "OpenRouter API key is not configured."
            )

        headers = {
            "Authorization": f"Bearer {settings.OPENROUTER_API_KEY}",
            "Content-Type": "application/json"
        }

        payload = {
            "model": model,
            "messages": [
                {
                    "role": "user",
                    "content": prompt
                }
            ]
        }

        if "temperature" in kwargs:
            payload["temperature"] = kwargs["temperature"]

        if "max_tokens" in kwargs:
            payload["max_tokens"] = kwargs["max_tokens"]

        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
                response = await client.post(
                    self.BASE_URL,
                    headers=headers,
                    json=payload
                )

                response.raise_for_status()
                data = response.json()

            choices = data.get("choices", [])

            if not choices:
                raise ProviderError(
                    "OpenRouter returned no response choices."
                )

            generated_text = (
                choices[0].get("message", {}).get("content")
            )

            if not isinstance(generated_text, str) or not generated_text:
                raise ProviderError(
                    "OpenRouter returned an empty or unsupported response."
                )

            usage = data.get("usage", {})

            return ProviderResponse(
                text=generated_text,
                input_tokens=usage.get("prompt_tokens"),
                output_tokens=usage.get("completion_tokens"),
                total_tokens=usage.get("total_tokens")
            )

        except httpx.HTTPStatusError as exc:
            raise ProviderError(
                f"OpenRouter API returned HTTP {exc.response.status_code}."
            ) from exc

        except httpx.RequestError as exc:
            raise ProviderError(
                "Unable to connect to OpenRouter API."
            ) from exc

    async def health_check(self) -> bool:
        return bool(settings.OPENROUTER_API_KEY)
