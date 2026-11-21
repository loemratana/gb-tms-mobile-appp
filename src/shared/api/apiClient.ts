import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";

import { env } from "@/config/env";
import {
  getAuthToken,
  getRefreshToken,
  setAuthToken,
  setRefreshToken,
} from "@/shared/storage/appStorage";

/**
 * What the client needs from whoever owns the session (the auth feature). Registered at startup
 * so this shared module never imports a feature.
 */
export type ApiSessionHandlers = {
  /** A refresh produced a new access token; keep the in-memory session in step. */
  onTokenRefreshed: (accessToken: string) => void;
  /** The refresh failed, so the session is dead: sign out locally and go to sign-in. */
  onSessionExpired: () => void;
};

let sessionHandlers: ApiSessionHandlers | null = null;

export function configureApiSession(handlers: ApiSessionHandlers): void {
  sessionHandlers = handlers;
}

export const api = axios.create({
  baseURL: env.apiUrl,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(async (config) => {
  const token = await getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

type RetryableRequestConfig = InternalAxiosRequestConfig & { _retry?: boolean };

const AUTH_ENDPOINTS_NO_REFRESH = ["/auth/login", "/auth/refresh-token"];

/** In-flight refresh, shared by every request that 401s while it's running. */
let refreshPromise: Promise<string> | null = null;

async function refreshAccessToken(): Promise<string> {
  const refreshToken = await getRefreshToken();
  if (!refreshToken) {
    throw new Error("No refresh token available");
  }

  // Plain axios, not `api` — this must not go through the request/response
  // interceptors above (no stale Authorization header to attach, and no risk
  // of a failure here re-entering the 401 handler below).
  const { data } = await axios.post<{ data: { accessToken: string; refreshToken: string } }>(
    `${env.apiUrl}/auth/refresh-token`,
    { refreshToken }
  );

  const tokens = data.data;
  await Promise.all([setAuthToken(tokens.accessToken), setRefreshToken(tokens.refreshToken)]);
  sessionHandlers?.onTokenRefreshed(tokens.accessToken);

  return tokens.accessToken;
}

const NO_CONTENT_STATUS = 204;

api.interceptors.response.use(
  (response) => {
    // Every API response except 204 is a JSON envelope. Anything else (empty body, HTML from a
    // proxy or another server on this host/port) would otherwise surface as `data.data === undefined`
    // deep inside a service, which React Query reports as "Query data cannot be undefined".
    const body: unknown = response.data;
    const isEnvelope = typeof body === "object" && body !== null;
    if (response.status === NO_CONTENT_STATUS || isEnvelope) return response;

    const request = `${response.config.method?.toUpperCase() ?? "GET"} ${response.config.baseURL ?? ""}${response.config.url ?? ""}`;
    if (__DEV__) {
      console.warn(
        `[api] Non-JSON response for ${request} (status ${response.status}, content-type ${String(response.headers["content-type"])}):`,
        typeof body === "string" ? body.slice(0, 300) : body,
      );
    }
    return Promise.reject(new Error("Unexpected response from the server. Please try again."));
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const isAuthEndpoint = AUTH_ENDPOINTS_NO_REFRESH.some((path) =>
      originalRequest?.url?.includes(path)
    );

    if (error.response?.status !== 401 || !originalRequest || originalRequest._retry || isAuthEndpoint) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      refreshPromise ??= refreshAccessToken().finally(() => {
        refreshPromise = null;
      });
      const newToken = await refreshPromise;

      originalRequest.headers.Authorization = `Bearer ${newToken}`;
      return api(originalRequest);
    } catch (refreshError) {
      sessionHandlers?.onSessionExpired();
      return Promise.reject(refreshError);
    }
  }
);
