import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  api,
  getStoredToken,
  registerUnauthorizedHandler,
  setStoredToken,
} from '../lib/api';
import type { ApiResponse, AuthUser } from '../types';

interface LoginPayload {
  email: string;
  password: string;
  device_name?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<AuthUser>;
  establishSession: (token: string, authUser: AuthUser) => void;
  updateUser: (patch: Partial<AuthUser>) => void;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const clearSession = useCallback(() => {
    setStoredToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      return;
    }
    try {
      const response = await api.get<ApiResponse<AuthUser>>('/auth/me');
      setUser(response.data.data);
    } catch {
      clearSession();
    }
  }, [clearSession]);

  useEffect(() => {
    registerUnauthorizedHandler(clearSession);
    return () => registerUnauthorizedHandler(null);
  }, [clearSession]);

  useEffect(() => {
    let active = true;
    const bootstrap = async () => {
      const token = getStoredToken();
      if (!token) {
        if (active) setIsLoading(false);
        return;
      }
      try {
        const response = await api.get<ApiResponse<AuthUser>>('/auth/me');
        if (active) setUser(response.data.data);
      } catch {
        clearSession();
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void bootstrap();
    return () => {
      active = false;
    };
  }, [clearSession]);

  const login = useCallback(async (payload: LoginPayload): Promise<AuthUser> => {
    const response = await api.post<
      ApiResponse<{ token: string; user: AuthUser }>
    >('/auth/login', {
      ...payload,
      device_name: payload.device_name ?? 'partsphere-web',
    });
    const { token, user: authUser } = response.data.data;
    setStoredToken(token);
    setUser(authUser);
    return authUser;
  }, []);

  const establishSession = useCallback((token: string, authUser: AuthUser) => {
    setStoredToken(token);
    setUser(authUser);
  }, []);

  const updateUser = useCallback((patch: Partial<AuthUser>) => {
    setUser((prev) => (prev ? { ...prev, ...patch } : prev));
  }, []);

  const logout = useCallback(async () => {
    try {
      if (getStoredToken()) {
        await api.post('/auth/logout');
      }
    } catch {
      // Ignore network error during logout; always clear local token
    } finally {
      clearSession();
    }
  }, [clearSession]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        establishSession,
        updateUser,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
