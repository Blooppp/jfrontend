import { CONFIG } from "./config";

const getStorage = (rememberMe = true): Storage | null => {
  if (typeof window === "undefined") return null;
  return rememberMe ? window.localStorage : window.sessionStorage;
};

export const getAccessToken = (): string | null => {
  if (typeof window === "undefined") return null;

  const token =
    localStorage.getItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN) ||
    sessionStorage.getItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN);

  if (!token || token === "undefined" || token === "null") return null;
  return token;
};

export const setTokens = (
  accessToken?: string | null,
  refreshToken?: string | null,
  rememberMe = true
): void => {
  if (typeof window === "undefined") return;

  // Remove stale tokens from both storage locations before saving.
  clearTokens();

  if (!accessToken || accessToken === "undefined" || accessToken === "null") {
    return;
  }

  const storage = getStorage(rememberMe);
  if (!storage) return;

  storage.setItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN, accessToken);

  if (refreshToken && refreshToken !== "undefined" && refreshToken !== "null") {
    storage.setItem(CONFIG.STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
  }
};

export const clearTokens = (): void => {
  if (typeof window === "undefined") return;

  localStorage.removeItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN);
  localStorage.removeItem(CONFIG.STORAGE_KEYS.REFRESH_TOKEN);
  sessionStorage.removeItem(CONFIG.STORAGE_KEYS.ACCESS_TOKEN);
  sessionStorage.removeItem(CONFIG.STORAGE_KEYS.REFRESH_TOKEN);
};

export const isAuthenticated = (): boolean => {
  return !!getAccessToken();
};
