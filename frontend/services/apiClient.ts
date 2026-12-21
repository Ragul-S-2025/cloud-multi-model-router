import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ||
  "http://127.0.0.1:8000/api/v1";

export class ApiError extends Error {
  status: number;
  detail: string;

  constructor(status: number, message: string, detail?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail ?? message;
  }
}

const STATUS_MESSAGES: Record<number, string> = {
  401: "Your session has expired or is unauthorized. Please sign in again.",
  403: "You do not have permission to access this resource.",
  422: "The request parameters were invalid.",
  500: "Internal server error while processing your request.",
  502: "Upstream AI provider failed to respond.",
  503: "Service is temporarily unavailable. Please try again shortly.",
};

async function getAccessToken(): Promise<string | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = getSupabaseClient();
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

function extractDetail(payload: unknown): string | undefined {
  if (!payload || typeof payload !== "object") return undefined;
  const record = payload as Record<string, unknown>;
  if (typeof record.detail === "string") return record.detail;
  if (Array.isArray(record.detail) && record.detail.length > 0) {
    const first = record.detail[0] as Record<string, unknown>;
    if (typeof first?.msg === "string") return first.msg;
  }
  if (typeof record.message === "string") return record.message;
  return undefined;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { requireAuth?: boolean } = {}
): Promise<T> {
  const { requireAuth = true, headers: customHeaders, ...rest } = options;
  const headers = new Headers(customHeaders);

  if (!headers.has("Content-Type") && rest.body) {
    headers.set("Content-Type", "application/json");
  }

  if (requireAuth) {
    const token = await getAccessToken();
    if (!token) {
      throw new ApiError(401, STATUS_MESSAGES[401]);
    }
    headers.set("Authorization", `Bearer ${token}`);
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${API_BASE_URL}${normalizedPath}`;

  let response: Response;
  try {
    response = await fetch(url, {
      ...rest,
      headers,
    });
  } catch (err) {
    const message =
      err instanceof Error
        ? `Network error: unable to reach API (${err.message}).`
        : "Network error: unable to reach API.";
    throw new ApiError(0, message);
  }

  let payload: unknown = null;
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    const detail = extractDetail(payload);
    const fallback =
      STATUS_MESSAGES[response.status] ??
      `Request failed with status ${response.status}.`;
    throw new ApiError(response.status, detail ?? fallback, detail);
  }

  return payload as T;
}
