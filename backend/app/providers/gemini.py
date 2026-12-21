
import httpx

from app.core.config import settings
from app.core.exceptions import ProviderError
from app.providers.base import BaseLLMProvider
from app.providers.schemas import ProviderResponse


class GeminiProvider(BaseLLMProvider):

    BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models"

    async def generate(
        self,
        prompt: str,
        model: str,
        **kwargs
    ) -> ProviderResponse:

        if not settings.GEMINI_API_KEY:
            raise ProviderError(
                "Gemini API key is not configured."
            )

        url = f"{self.BASE_URL}/{model}:generateContent"

        headers = {
            "Content-Type": "application/json",
            "x-goog-api-key": settings.GEMINI_API_KEY
        }

        payload = {
            "contents": [
                {
                    "parts": [
                        {
                            "text": prompt
                        }
                    ]
                }
            ]
        }

        generation_config = {}

        if "temperature" in kwargs:
            generation_config["temperature"] = kwargs["temperature"]

        if "max_tokens" in kwargs:
            generation_config["maxOutputTokens"] = kwargs["max_tokens"]

        if generation_config:
            payload["generationConfig"] = generation_config

        try:
            async with httpx.AsyncClient(timeout=60.0) as client:

                response = await client.post(
                    url,
                    headers=headers,
                    json=payload
                )

                response.raise_for_status()
                data = response.json()

            candidates = data.get("candidates", [])

            if not candidates:
                raise ProviderError(
                    "Gemini returned no response candidates."
                )

            parts = candidates[0].get("content", {}).get("parts", [])

            generated_text = "".join(
                part.get("text", "")
                for part in parts
                if isinstance(part.get("text"), str)
            )

            if not generated_text:
                raise ProviderError(
                    "Gemini returned an empty response."
                )

            usage = data.get("usageMetadata", {})

            return ProviderResponse(
                text=generated_text,
                input_tokens=usage.get("promptTokenCount"),
                output_tokens=usage.get("candidatesTokenCount"),
                total_tokens=usage.get("totalTokenCount")
            )

        except httpx.HTTPStatusError as exc:
            raise ProviderError(
                f"Gemini API returned HTTP {exc.response.status_code}."
            ) from exc

        except httpx.RequestError as exc:
            raise ProviderError(
                "Unable to connect to Gemini API."
            ) from exc

    async def health_check(self) -> bool:
        return bool(settings.GEMINI_API_KEY)
