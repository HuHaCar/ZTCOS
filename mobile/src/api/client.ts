import { Platform } from 'react-native';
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
  /** 有效秒数，当前为 1800 秒（30 分钟）。 */
  accessTokenExpiresIn: number;
  refreshToken: string;
  /** 有效秒数，当前为 172800 秒（2 天）。 */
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

// Access Token 只放内存；长期有效的 Refresh Token 存 Keystore/Keychain（Web 预览用 localStorage）。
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
  return parseResponseFromText<T>(res, text);
}

function parseResponseFromText<T>(res: Response, text: string): T {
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
  // 返回 200 但不是 JSON（常见于接口地址/端口写错，打到了 nginx 或其它网站），给出明确提示。
  if (body === null) {
    throw new ApiError(
      res.status,
      'INVALID_RESPONSE',
      '服务器返回的非 JSON 数据，请检查接口地址和端口是否正确',
    );
  }
  return body as T;
}

function logHttp(method: string, path: string, status: number | string, reqBody?: unknown, resText?: string) {
  if (!__DEV__) {
    return;
  }
  const req = reqBody ? ` body=${String(reqBody).slice(0, 300)}` : '';
  const res = resText != null ? ` <- ${status} ${resText.slice(0, 300)}` : '';
  console.log(`[HTTP] ${method} ${path}${req}${res}`);
}

/** 不带鉴权处理的底层 JSON 请求（用于登录、获取公钥）。 */
export async function rawRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const method = init.method || 'GET';
  const res = await fetch(API_BASE_URL + path, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  });
  const text = await res.text();
  logHttp(method, path, res.status, init.body, text);
  return parseResponseFromText<T>(res, text);
}

/** 保存新签发的令牌对并通知登录状态上下文。 */
export async function applySession(session: TokenResponse): Promise<void> {
  await persistSession(session);
}

/** 启动时读取已保存的 Refresh Token 并换取新会话。 */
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
 * 多个并发 401 共用同一次 POST /api/auth/refresh 请求，轮换 Refresh Token
 * 并返回新会话；Refresh Token 失效时返回 null。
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
 * 带鉴权的请求：自动附加 Bearer Access Token，遇到 401 时自动刷新并重试一次，
 * 调用方无需自行处理 Token 过期。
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
  const text = await res.text();
  logHttp(init.method || 'GET', path, res.status, init.body, text);
  return parseResponseFromText<T>(res, text);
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
    // 尽力通知服务端吊销令牌；无论成功与否都会清空本地会话。
  }
  await clearSession();
}

/** 把服务端相对上传路径（如 /uploads/2026/12/x.jpg）解析为完整 URL。 */
export function fileUrl(url: string): string {
  if (!url) {
    return url;
  }
  return url.startsWith('http') ? url : API_BASE_URL + url;
}

/**
 * 上传单张图片（jpg/png，≤5MB）到 POST /api/files/upload 并返回相对 URL。
 * 同时兼容原生（文件 uri）和 Web（blob/data uri）。
 */
export async function uploadImage(uri: string, fileNameHint?: string): Promise<string> {
  const buildForm = async () => {
    const form = new FormData();
    const cleanUri = uri.split('?')[0];
    const ext = cleanUri.toLowerCase().endsWith('.png') ? 'png' : 'jpg';
    const fileName = fileNameHint || `photo-${Date.now()}.${ext}`;
    if (Platform.OS === 'web') {
      const blob = await (await fetch(uri)).blob();
      form.append('file', blob, fileName);
    } else {
      form.append('file', {
        uri,
        name: fileName,
        type: ext === 'png' ? 'image/png' : 'image/jpeg',
      } as unknown as Blob);
    }
    return form;
  };

  const doUpload = async (token: string | null) =>
    fetch(API_BASE_URL + '/api/files/upload', {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: await buildForm(),
    });

  let res = await doUpload(accessToken);
  if (res.status === 401 && refreshToken) {
    const refreshed = await refreshSession();
    if (refreshed) {
      res = await doUpload(refreshed.accessToken);
    }
  }
  const data = await parseResponse<{ url: string }>(res);
  if (__DEV__) {
    console.log(`[HTTP] POST /api/files/upload <- ${res.status} ${data.url}`);
  }
  return data.url;
}
