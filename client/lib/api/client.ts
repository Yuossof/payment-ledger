import type { ApiResponse } from "@/types/api";
import { ApiError } from "./errors";

const API_BASE = "/api/v1";

let refreshPromise: Promise<boolean> | null = null;

async function parseResponseBody(res: Response): Promise<unknown> {
  const contentType = res.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    try {
      return await res.json();
    } catch {
      return null;
    }
  }
  const text = await res.text();
  return text || null;
}

async function refreshAccessToken(): Promise<boolean> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const res = await fetch(`${API_BASE}/auth/refresh`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });
      return res.ok;
    } catch {
      return false;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  skipAuthRefresh?: boolean;
}

function isEnvelope(payload: unknown): payload is ApiResponse<unknown> {
  return (
    typeof payload === "object" &&
    payload !== null &&
    "success" in payload &&
    typeof (payload as { success: unknown }).success === "boolean"
  );
}

function extractApiError(status: number, payload: unknown): ApiError {
  if (isEnvelope(payload) && payload.error) {
    return new ApiError(
      payload.error.message || "Request failed",
      status,
      payload.error.code || "api_error",
      payload.error.errors
    );
  }
  if (typeof payload === "string" && payload.trim().length > 0) {
    return new ApiError(payload.trim(), status, "api_error");
  }
  return new ApiError(`Request failed with status ${status}`, status, "api_error");
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { body, headers, skipAuthRefresh = false, ...rest } = options;

  const execute = () =>
    fetch(`${API_BASE}${path}`, {
      ...rest,
      credentials: "include",
      headers: {
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

  let res = await execute();
  let payload = await parseResponseBody(res);

  const isAuthTokenError =
    res.status === 401 ||
    (res.status === 400 &&
      isEnvelope(payload) &&
      payload.error?.code === "invalid_token");

  if (isAuthTokenError && !skipAuthRefresh) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      res = await execute();
      payload = await parseResponseBody(res);
    } else {
      throw new ApiError(
        "Your session has expired. Please sign in again.",
        401,
        "session_expired"
      );
    }
  }

  if (!res.ok) {
    throw extractApiError(res.status, payload);
  }

  if (isEnvelope(payload)) {
    if (!payload.success) {
      throw extractApiError(res.status, payload);
    }
    return payload.data as T;
  }

  return payload as T;
}
