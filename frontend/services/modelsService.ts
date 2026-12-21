import { apiRequest } from "@/services/apiClient";
import type { ModelsResponse } from "@/types/api";

export async function getModels(): Promise<ModelsResponse> {
  return apiRequest<ModelsResponse>("/models/", { requireAuth: false });
}
