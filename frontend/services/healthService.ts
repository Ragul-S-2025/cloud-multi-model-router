import { apiRequest } from "@/services/apiClient";
import type { HealthResponse } from "@/types/api";

export async function getHealth(): Promise<HealthResponse> {
  return apiRequest<HealthResponse>("/health/", { requireAuth: false });
}
