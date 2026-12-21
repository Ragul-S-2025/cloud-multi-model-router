
from typing import Literal, Optional

from pydantic import BaseModel, Field


class RoutingRequest(BaseModel):
    prompt: str = Field(
        ...,
        min_length=1,
        max_length=10000,
        description="User prompt to be processed by the model router"
    )

    preferred_provider: Optional[
        Literal["gemini", "openrouter"]
    ] = Field(
        default=None,
        description="Optional preferred LLM provider"
    )

    max_cost_usd: Optional[float] = Field(
        default=None,
        gt=0,
        description="Maximum allowed request cost in USD"
    )

    max_output_tokens: int = Field(
    default=512,
    gt=0,
    le=8192,
    description="Maximum expected output tokens for cost estimation"
    )

    explain: bool = Field(
        default=True,
        description="Whether to return the routing explanation"
    )
