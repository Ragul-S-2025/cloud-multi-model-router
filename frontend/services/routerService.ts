import { apiRequest } from "@/services/apiClient";
import type { RoutingRequest, RoutingResponse } from "@/types/api";

export async function routePrompt(
  payload: RoutingRequest
): Promise<RoutingResponse> {
  return apiRequest<RoutingResponse>("/router/route", {
    method: "POST",
    body: JSON.stringify(payload),
    requireAuth: true,
  });
}
