
from typing import Any, Optional

from pydantic import BaseModel, Field


class RoutingResponse(BaseModel):
    status: str = Field(default="success")
    request_id: Optional[str] = None
    selected_provider: Optional[str] = None
    selected_model: Optional[str] = None
    response: Optional[str] = None

    # Token Usage
    input_tokens: Optional[int] = None
    output_tokens: Optional[int] = None
    total_tokens: Optional[int] = None

    # Performance and Cost
    estimated_cost_usd: Optional[float] = None
    estimated_cost_inr: Optional[float] = None
    latency_ms: Optional[float] = None
    explanation: Optional[str] = None


class APIResponse(BaseModel):
    status: str
    message: str
    data: Optional[dict[str, Any]] = None