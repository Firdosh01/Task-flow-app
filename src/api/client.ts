import {
  create,
  isAxiosError,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from "axios";

import { API_URL, deviceTimezone } from "./config";
import { ApiError, toApiError } from "./errors";
import { loadSession, saveSession, type Session } from "./tokenStorage";

declare module "axios" {
  interface AxiosRequestConfig {
    /** No access token is attached and a 401 is not treated as an expired session. */
    public?: boolean;
    retried?: boolean;
    sentToken?: string;
  }
}

export type Tokens = {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
};
export type Meta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};
export type Envelope<T, M = Meta> = { success: boolean; data: T; meta?: M };

export const http = create({ baseURL: API_URL, timeout: 15_000 });

/* ---------- session ---------- */

let session: Session | null = null;
let refreshing: Promise<void> | null = null;
let onExpired: () => void = () => {};

export const setSessionExpiredHandler = (handler: () => void) => {
  onExpired = handler;
};

export async function restoreSession() {
  session = await loadSession();
  return session;
}

export async function setSession(next: Session | null) {
  session = next;
  await saveSession(next);
}

export const getRefreshToken = () => session?.refreshToken;

/** Waits for a rotation in progress, so callers see the newest refresh token. */
export const settleRefresh = () =>
  refreshing?.catch(() => {}) ?? Promise.resolve();

async function expire() {
  if (!session) return;
  await setSession(null);
  onExpired();
}

/** Refresh tokens work once, so every waiting request shares a single rotation. */
function refresh() {
  refreshing ??= (async () => {
    const current = session;
    if (!current)
      throw new ApiError("Please sign in again.", "UNAUTHORIZED", 401);
    try {
      const { data } = await http.post<Envelope<Tokens>>(
        "/auth/refresh",
        { refreshToken: current.refreshToken },
        { public: true },
      );
      // Ignore the result if the user signed out or switched account meanwhile.
      if (session === current) {
        await setSession({
          accessToken: data.data.accessToken,
          refreshToken: data.data.refreshToken,
        });
      }
    } catch (error) {
      const apiError = toApiError(error);
      // A network failure keeps the session; only a rejected token ends it.
      if (apiError.status === 401 && session === current) await expire();
      throw apiError;
    }
  })().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

/* ---------- interceptors ---------- */

http.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const timezone = deviceTimezone();
  if (timezone) config.headers.set("X-Timezone", timezone);
  if (!config.public && session) {
    config.sentToken = session.accessToken;
    config.headers.set("Authorization", `Bearer ${session.accessToken}`);
  }
  return config;
});

http.interceptors.response.use(undefined, async (error: unknown) => {
  const apiError = toApiError(error);
  const config = isAxiosError(error) ? error.config : undefined;
  if (apiError.status !== 401 || !config || config.public || !session)
    throw apiError;

  const stale = config.sentToken !== session.accessToken;
  if (!config.retried && (stale || apiError.code === "TOKEN_EXPIRED")) {
    if (!stale) await refresh();
    return http.request({ ...config, retried: true });
  }
  await expire();
  throw apiError;
});

/* ---------- verbs ---------- */

/** Unwraps `{ success, data, meta }` and rejects anything else (a proxy error page, say). */
export async function request<T, M = Meta>(
  config: AxiosRequestConfig,
): Promise<Envelope<T, M>> {
  try {
    const { data } = await http.request<Envelope<T, M>>(config);
    if (
      !data ||
      data.success !== true ||
      data.data === undefined ||
      data.data === null
    ) {
      throw new ApiError(
        "The server sent an unexpected response.",
        "BAD_RESPONSE",
      );
    }
    return data;
  } catch (error) {
    throw toApiError(error);
  }
}

export type Page<T, M = Meta> = { items: T[]; meta: M };

/** A paginated GET. Tolerates a missing list or meta rather than crashing a screen. */
export async function getPage<T, M extends Meta = Meta>(
  url: string,
  params: object,
  map: (item: T) => T,
): Promise<Page<T, M>> {
  const { data, meta } = await request<T[], M>({ method: "GET", url, params });
  const items = Array.isArray(data) ? data.map(map) : [];
  return {
    items,
    meta:
      meta ??
      ({
        page: 1,
        limit: items.length,
        total: items.length,
        totalPages: 1,
      } as M),
  };
}

export const get = async <T>(
  url: string,
  params?: object,
  config?: AxiosRequestConfig,
) => (await request<T>({ ...config, method: "GET", url, params })).data;
export const post = async <T>(
  url: string,
  body?: object,
  config?: AxiosRequestConfig,
) => (await request<T>({ ...config, method: "POST", url, data: body })).data;
export const put = async <T>(
  url: string,
  body?: object,
  config?: AxiosRequestConfig,
) => (await request<T>({ ...config, method: "PUT", url, data: body })).data;
export const patch = async <T>(
  url: string,
  body?: object,
  config?: AxiosRequestConfig,
) => (await request<T>({ ...config, method: "PATCH", url, data: body })).data;
export const del = async <T>(
  url: string,
  body?: object,
  config?: AxiosRequestConfig,
) => (await request<T>({ ...config, method: "DELETE", url, data: body })).data;
