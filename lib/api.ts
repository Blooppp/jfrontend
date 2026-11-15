import { CONFIG } from "./config";
import { getAccessToken } from "./auth";

interface FetchOptions extends RequestInit {
  requiresAuth?: boolean;
}

export async function apiClient<T>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<T> {
  const { requiresAuth = false, headers, ...restOptions } = options;

  const requestHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    ...(headers as Record<string, string> | undefined),
  };

  if (requiresAuth) {
    const token = getAccessToken();
    if (token) requestHeaders.Authorization = `Bearer ${token}`;
  }

  let response: Response;

  try {
    response = await fetch(`${CONFIG.API_BASE_URL}${endpoint}`, {
      ...restOptions,
      headers: requestHeaders,
    });
  } catch {
    throw new Error(
      "Cannot reach the backend. Please check the server and try again."
    );
  }

  const raw = await response.text();
  let data: any = {};

  try {
    data = raw ? JSON.parse(raw) : {};
  } catch {
    data = { message: raw || "The server returned an unreadable response." };
  }

  if (!response.ok || data.error) {
    const message = Array.isArray(data.message)
      ? data.message.join(", ")
      : data.message || data.error || "An unexpected error occurred.";
    throw new Error(message);
  }

  return data as T;
}
