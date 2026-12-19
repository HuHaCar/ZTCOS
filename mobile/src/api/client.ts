import { deleteSecureItem, getSecureItem, setSecureItem } from '../auth/storage';
import { API_BASE_URL } from './config';

export type UserDto = {
  id: number;
  username: string;
  displayName: string;
  role: string;
};

export type TokenResponse = {
  tokenType: string;
  accessToken: string;
  /** Seconds, currently 1800 (30 minutes). */
  accessTokenExpiresIn: number;
  refreshToken: string;
  /** Seconds, currently 172800 (2 days). */
  refreshTokenExpiresIn: number;
  user: UserDto;
};

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

const REFRESH_TOKEN_KEY = 'ztcos.auth.refreshToken';

// Access token lives only in memory; the long-lived refresh token is kept in Keystore/Keychain (or localStorage on web).
let accessToken: string | null = null;
let refreshToken: string | null = null;
let sessionListener: ((session: TokenResponse | null) => void) | null = null;
let refreshInFlight: Promise<TokenResponse | null> | null = null;

export function setSessionListener(listener: ((session: TokenResponse | null) => void) | null) {
  sessionListener = listener;
}

async function persistSession(session: TokenResponse | null) {
  accessToken = session?.accessToken ?? null;
  refreshToken = session?.refreshToken ?? null;
  if (session) {
    await setSecureItem(REFRESH_TOKEN_KEY, session.refreshToken);
  } else {
    await deleteSecureItem(REFRESH_TOKEN_KEY).catch(() => undefined);
  }
  sessionListener?.(session);
}

async function parseResponse<T>(res: Response): Promise<T> {
  const text = await res.text();
  let body: unknown = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = null;
  }
  if (!res.ok) {
    const err = body as { code?: string; message?: string } | null;
    throw new ApiError(
      res.status,
      err?.code || 'HTTP_' + res.status,
      err?.message || `请求失败（${res.status}）`,
    );
  }
  return body as T;
}

/** Low-level JSON request without auth handling (used for login/public-key). */
export async function rawRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(API_BASE_URL + path, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  });
  return parseResponse<T>(res);
}

/** Persists a freshly issued token pair and notifies the auth context. */
export async function applySession(session: TokenResponse): Promise<void> {
  await persistSession(session);
}

/** Loads the stored refresh token and exchanges it for a fresh session on app start. */
export async function restoreSession(): Promise<TokenResponse | null> {
  const stored = await getSecureItem(REFRESH_TOKEN_KEY).catch(() => null);
  if (!stored) {
    return null;
  }
  refreshToken = stored;
  try {
    return await refreshSession();
  } catch {
    await clearSession();
    return null;
  }
}

export async function clearSession(): Promise<void> {
  await persistSession(null);
}

/**
 * Calls POST /api/auth/refresh once for all concurrent 401s, rotates the refresh token
 * and returns the new session (or null when the refresh token is no longer valid).
 */
async function refreshSession(): Promise<TokenResponse | null> {
  if (!refreshToken) {
    return null;
  }
  if (refreshInFlight) {
    return refreshInFlight;
  }
  const currentRefreshToken = refreshToken;
  refreshInFlight = (async () => {
    try {
      const session = await rawRequest<TokenResponse>('/api/auth/refresh', {
        method: 'POST',
        body: JSON.stringify({ refreshToken: currentRefreshToken }),
      });
      await persistSession(session);
      return session;
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        await clearSession();
        return null;
      }
      throw err;
    } finally {
      refreshInFlight = null;
    }
  })();
  return refreshInFlight;
}

/**
 * Authenticated fetch: attaches the Bearer access token and transparently refreshes it once
 * when the server answers 401, so callers never have to deal with token expiry.
 */
export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const doFetch = (token: string | null) =>
    fetch(API_BASE_URL + path, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init.headers || {}),
      },
    });

  let res = await doFetch(accessToken);
  if (res.status === 401 && refreshToken) {
    const refreshed = await refreshSession();
    if (refreshed) {
      res = await doFetch(refreshed.accessToken);
    }
  }
  return parseResponse<T>(res);
}

export async function logout(): Promise<void> {
  const token = refreshToken;
  try {
    if (token) {
      await rawRequest('/api/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refreshToken: token }),
      });
    }
  } catch {
    // Best-effort server revocation; the local session is always cleared.
  }
  await clearSession();
}
