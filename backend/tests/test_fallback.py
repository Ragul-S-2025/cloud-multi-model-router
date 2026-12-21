
import pytest

from app.core.exceptions import ProviderError
from app.orchestration.langchain_fallback import create_fallback_chain
from app.providers.schemas import ProviderResponse
from app.providers.service import provider_service


@pytest.mark.asyncio
async def test_openrouter_failure_uses_gemini_fallback(monkeypatch):

    async def mock_generate_response(
        provider_name,
        model,
        prompt,
        **kwargs
    ):

        if provider_name == "openrouter":
            raise ProviderError("Simulated OpenRouter failure")

        if provider_name == "gemini":
            return ProviderResponse(
                text="Gemini fallback response",
                input_tokens=10,
                output_tokens=20,
                total_tokens=30
            )

        raise ProviderError("Unexpected provider")

    monkeypatch.setattr(
        provider_service,
        "generate_response",
        mock_generate_response
    )

    chain = create_fallback_chain(
        primary_provider="openrouter",
        max_output_tokens=512,
        max_cost_usd=0.002,
        estimated_input_tokens=10
    )

    result = await chain.ainvoke("Explain what an LLM is.")

    assert result["provider"] == "gemini"
    assert result["model"] == "gemini-3.5-flash-lite"
    assert result["response"] == "Gemini fallback response"


@pytest.mark.asyncio
async def test_fallback_rejected_when_over_budget(monkeypatch):

    calls = []

    async def mock_generate_response(
        provider_name,
        model,
        prompt,
        **kwargs
    ):
        calls.append(provider_name)
        raise ProviderError("Simulated OpenRouter failure")

    monkeypatch.setattr(
        provider_service,
        "generate_response",
        mock_generate_response
    )

    chain = create_fallback_chain(
        primary_provider="openrouter",
        max_output_tokens=512,
        max_cost_usd=0.0005,
        estimated_input_tokens=10
    )

    with pytest.raises(Exception):
        await chain.ainvoke("Explain what an LLM is.")

    assert calls == ["openrouter"]
