
import pytest

from app.providers.pricing import calculate_cost


def test_openrouter_cost():
    result = calculate_cost(
        "openai/gpt-4o-mini",
        input_tokens=18,
        output_tokens=65
    )

    assert result["estimated_cost_usd"] == pytest.approx(0.0000417)


def test_gemini_cost():
    result = calculate_cost(
        "gemini-3.5-flash-lite",
        input_tokens=12,
        output_tokens=57
    )

    assert result["estimated_cost_usd"] == pytest.approx(0.0001461)


def test_zero_tokens():
    result = calculate_cost(
        "openai/gpt-4o-mini",
        input_tokens=0,
        output_tokens=0
    )

    assert result["estimated_cost_usd"] == 0
    assert result["estimated_cost_inr"] == 0


def test_missing_token_counts():
    result = calculate_cost(
        "openai/gpt-4o-mini",
        input_tokens=None,
        output_tokens=65
    )

    assert result is None


def test_unsupported_model():
    result = calculate_cost(
        "unknown-model",
        input_tokens=18,
        output_tokens=65
    )

    assert result is None


def test_negative_tokens():
    with pytest.raises(ValueError):
        calculate_cost(
            "openai/gpt-4o-mini",
            input_tokens=-1,
            output_tokens=65
        )
import pytest

from app.providers.pricing import calculate_cost


def test_openrouter_cost():
    result = calculate_cost(
        "openai/gpt-4o-mini",
        input_tokens=18,
        output_tokens=65
    )

    assert result["estimated_cost_usd"] == pytest.approx(0.0000417)


def test_gemini_cost():
    result = calculate_cost(
        "gemini-3.5-flash-lite",
        input_tokens=12,
        output_tokens=57
    )

    assert result["estimated_cost_usd"] == pytest.approx(0.0001461)


def test_zero_tokens():
    result = calculate_cost(
        "openai/gpt-4o-mini",
        input_tokens=0,
        output_tokens=0
    )

    assert result["estimated_cost_usd"] == 0
    assert result["estimated_cost_inr"] == 0


def test_missing_token_counts():
    result = calculate_cost(
        "openai/gpt-4o-mini",
        input_tokens=None,
        output_tokens=65
    )

    assert result is None


def test_unsupported_model():
    result = calculate_cost(
        "unknown-model",
        input_tokens=18,
        output_tokens=65
    )

    assert result is None


def test_negative_tokens():
    with pytest.raises(ValueError):
        calculate_cost(
            "openai/gpt-4o-mini",
            input_tokens=-1,
            output_tokens=65
        )