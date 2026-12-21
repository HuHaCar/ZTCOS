import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  ApiError,
  TokenResponse,
  UserDto,
  applySession,
  clearSession,
  logout as apiLogout,
  rawRequest,
  restoreSession,
  setSessionListener,
} from '../api/client';
import { encryptPasswordForLogin } from './crypto';

type AuthStatus = 'restoring' | 'signedOut' | 'signedIn';

type AuthContextValue = {
  status: AuthStatus;
  user: UserDto | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

// 真实后端鉴权：RSA 加密密码 + 双 Token（Access 30 分钟、Refresh 2 天）。
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('restoring');
  const [user, setUser] = useState<UserDto | null>(null);

  useEffect(() => {
    // 当 API 客户端因刷新失败清空会话时，同步更新 React 登录状态。
    setSessionListener(session => {
      setUser(session?.user ?? null);
      setStatus(session ? 'signedIn' : 'signedOut');
    });
    let active = true;
    restoreSession()
      .then(session => {
        if (!active) {
          return;
        }
        if (!session) {
          setUser(null);
          setStatus('signedOut');
        }
      })
      .catch(() => {
        if (active) {
          setUser(null);
          setStatus('signedOut');
        }
      });
    return () => {
      active = false;
      setSessionListener(null);
    };
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    // 密码不会以明文离开设备：先使用服务端公钥做 RSA-OAEP 加密。
    const encryptedPassword = await encryptPasswordForLogin(password);
    try {
      const session = await rawRequest<TokenResponse>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, encryptedPassword }),
      });
      await applySession(session);
    } catch (err) {
      if (err instanceof ApiError) {
        throw err;
      }
      throw new ApiError(0, 'NETWORK_ERROR', '无法连接服务器，请检查网络或后端地址');
    }
  }, []);

  const logout = useCallback(async () => {
    await apiLogout();
    await clearSession();
  }, []);

  const value = useMemo(() => ({ status, user, login, logout }), [status, user, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
