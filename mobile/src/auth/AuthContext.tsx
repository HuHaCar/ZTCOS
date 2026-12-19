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

// Real backend auth: RSA-encrypted password + dual token (30 min access / 2 days refresh).
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('restoring');
  const [user, setUser] = useState<UserDto | null>(null);

  useEffect(() => {
    // Keep React state in sync when the api client clears the session on refresh failure.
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
    // Password never leaves the device in plaintext: RSA-OAEP encrypt with the server key.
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
