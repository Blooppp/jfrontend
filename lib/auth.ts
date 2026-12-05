// lib/auth.ts
import { CONFIG } from "./config";

const isValid = (value: string | null | undefined): value is string =>
  !!value && value !== "undefined" && value !== "null";

// Reads from localStorage first ("Remember me" on), then sessionStorage.
const readToken = (key: string): string | null => {
  if (typeof window === "undefined") return null;
  const stored = localStorage.getItem(key) ?? sessionStorage.getItem(key);
  return isValid(stored) ? stored : null;
};

export const getAccessToken = (): string | null =>
  readToken(CONFIG.STORAGE_KEYS.ACCESS_TOKEN);

export const getUserId = (): number | null => {
  const token = getAccessToken();
  if (!token) return null;

  try {
    const payloadBase64 = token.split(".")[1];
    const decodedPayload = JSON.parse(atob(payloadBase64));
    const userId = decodedPayload.sub ?? decodedPayload.id ?? decodedPayload.userId;
    return userId ? Number(userId) : null;
  } catch {
    return null;
  }
};

/**
 * Saves the tokens. With rememberMe = true they go to localStorage and survive
 * a browser restart; with false they go to sessionStorage and last only for
 * the current tab.
 */
export const setTokens = (
  accessToken?: string,
  refreshToken?: string,
  rememberMe: boolean = true
): void => {
  if (typeof window === "undefined") return;

  clearTokens();

  const target = rememberMe ? localStorage : sessionStorage;

  if (isValid(accessToken)) {
    target.setItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN, accessToken);
  }
  if (isValid(refreshToken)) {
    target.setItem(CONFIG.STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
  }
};

export const clearTokens = (): void => {
  if (typeof window === "undefined") return;
  for (const store of [localStorage, sessionStorage]) {
    store.removeItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN);
    store.removeItem(CONFIG.STORAGE_KEYS.REFRESH_TOKEN);
  }
};

export const isAuthenticated = (): boolean => {
  return !!getAccessToken();
};
