import { apiRequest } from "@/services/apiClient";
import type {
  AnalyticsDateParams,
  AnalyticsResponse,
  RoutingHistoryParams,
  RoutingHistoryResponse,
} from "@/types/api";

function buildQuery(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      search.set(key, String(value));
    }
  });
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

export async function getAnalytics(
  params: AnalyticsDateParams = {}
): Promise<AnalyticsResponse> {
  const qs = buildQuery({
    start_date: params.start_date,
    end_date: params.end_date,
  });
  return apiRequest<AnalyticsResponse>(`/analytics/${qs}`, {
    requireAuth: true,
  });
}

export async function getRoutingHistory(
  params: RoutingHistoryParams = {}
): Promise<RoutingHistoryResponse> {
  const qs = buildQuery({
    limit: params.limit,
    offset: params.offset,
    start_date: params.start_date,
    end_date: params.end_date,
    provider: params.provider,
    model: params.model,
    status: params.status,
  });
  return apiRequest<RoutingHistoryResponse>(`/analytics/history${qs}`, {
    requireAuth: true,
  });
}
