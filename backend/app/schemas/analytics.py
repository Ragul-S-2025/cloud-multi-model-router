
from pydantic import BaseModel, Field
from datetime import datetime


class AnalyticsMetrics(BaseModel):
    total_requests: int
    successful_requests: int
    failed_requests: int
    failure_rate_percent: float
    total_tokens: int
    total_cost_usd: float
    total_cost_inr: float
    average_latency_ms: float


class ProviderAnalytics(BaseModel):
    provider: str | None
    total_requests: int
    successful_requests: int
    failed_requests: int
    failure_rate_percent: float
    total_tokens: int
    total_cost_usd: float
    total_cost_inr: float
    average_latency_ms: float


class ModelAnalytics(BaseModel):
    model: str | None
    provider: str | None
    total_requests: int
    total_tokens: int
    total_cost_usd: float
    total_cost_inr: float
    average_latency_ms: float


class ErrorAnalytics(BaseModel):
    error_message: str
    total_occurrences: int


class AnalyticsResponse(BaseModel):
    status: str
    message: str
    tracking_status: str
    metrics: AnalyticsMetrics
    successful_vs_failed: dict[str, int]
    provider_analytics: list[ProviderAnalytics]
    model_analytics: list[ModelAnalytics] = Field(default_factory=list)
    error_analytics: list[ErrorAnalytics] = Field(default_factory=list)


class RoutingHistoryItem(BaseModel):
    id: int
    request_id: str
    selected_provider: str | None
    selected_model: str | None
    input_tokens: int | None
    output_tokens: int | None
    total_tokens: int | None
    estimated_cost_usd: float | None
    estimated_cost_inr: float | None
    latency_ms: float | None
    status: str
    error_message: str | None = None
    created_at: datetime


class RoutingHistoryResponse(BaseModel):
    status: str
    total_records: int
    limit: int
    offset: int
    history: list[RoutingHistoryItem]
