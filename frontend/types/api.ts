export interface HealthResponse {
  status: string;
  application: string;
  version: string;
  environment: string;
}

export interface ProviderSummary {
  name: string;
  provider: string;
}

export interface ModelCatalogItem {
  model_id: string;
  provider: string;
  display_name: string;
  capabilities: string[];
  status: string;
  input_cost_per_1m?: number;
  output_cost_per_1m?: number;
}

export interface ModelsResponse {
  status: string;
  total_models: number;
  total_providers: number;
  providers: ProviderSummary[];
  models: ModelCatalogItem[];
}

export type PreferredProvider = "gemini" | "openrouter";

export interface RoutingRequest {
  prompt: string;
  preferred_provider?: PreferredProvider | null;
  max_cost_usd?: number | null;
  max_output_tokens?: number;
  explain?: boolean;
}

export interface RoutingResponse {
  status: string;
  request_id: string | null;
  selected_provider: string | null;
  selected_model: string | null;
  response: string | null;
  input_tokens: number | null;
  output_tokens: number | null;
  total_tokens: number | null;
  estimated_cost_usd: number | null;
  estimated_cost_inr: number | null;
  latency_ms: number | null;
  explanation: string | null;
}

export interface AnalyticsMetrics {
  total_requests: number;
  successful_requests: number;
  failed_requests: number;
  failure_rate_percent: number;
  total_tokens: number;
  total_cost_usd: number;
  total_cost_inr: number;
  average_latency_ms: number;
}

export interface ProviderAnalytics {
  provider: string | null;
  total_requests: number;
  successful_requests: number;
  failed_requests: number;
  failure_rate_percent: number;
  total_tokens: number;
  total_cost_usd: number;
  total_cost_inr: number;
  average_latency_ms: number;
}

export interface ModelAnalytics {
  model: string | null;
  provider: string | null;
  total_requests: number;
  total_tokens: number;
  total_cost_usd: number;
  total_cost_inr: number;
  average_latency_ms: number;
}

export interface ErrorAnalytics {
  error_message: string;
  total_occurrences: number;
}

export interface AnalyticsResponse {
  status: string;
  message: string;
  tracking_status: string;
  metrics: AnalyticsMetrics;
  successful_vs_failed: Record<string, number>;
  provider_analytics: ProviderAnalytics[];
  model_analytics: ModelAnalytics[];
  error_analytics: ErrorAnalytics[];
}

export interface RoutingHistoryItem {
  id: number;
  request_id: string;
  selected_provider: string | null;
  selected_model: string | null;
  input_tokens: number | null;
  output_tokens: number | null;
  total_tokens: number | null;
  estimated_cost_usd: number | null;
  estimated_cost_inr: number | null;
  latency_ms: number | null;
  status: string;
  error_message: string | null;
  created_at: string;
}

export interface RoutingHistoryResponse {
  status: string;
  total_records: number;
  limit: number;
  offset: number;
  history: RoutingHistoryItem[];
}

export interface AnalyticsDateParams {
  start_date?: string;
  end_date?: string;
}

export interface RoutingHistoryParams extends AnalyticsDateParams {
  limit?: number;
  offset?: number;
  provider?: string;
  model?: string;
  status?: string;
}
