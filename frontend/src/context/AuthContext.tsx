import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { User } from '../types/api';
import { fetchCurrentUser, login as apiLogin, register as apiRegister, tokenStore } from '../services/api';

const USER_KEY = 'sd_user';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw || !tokenStore.get()) return null;
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

function storeUser(user: User) {
  try {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    // sessão só em memória
  }
}

function clearStoredSession() {
  tokenStore.clear();
  try {
    localStorage.removeItem(USER_KEY);
  } catch {
    // idem
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => readStoredUser());

  // Revalida a sessão persistida contra GET /api/auth/me; se o token expirou
  // (60 min) ou foi revogado, limpa tudo e volta para a tela de login.
  useEffect(() => {
    if (!tokenStore.get()) return;
    let cancelled = false;
    fetchCurrentUser()
      .then((fresh) => {
        if (!cancelled) {
          setUser(fresh);
          storeUser(fresh);
        }
      })
      .catch(() => {
        if (!cancelled) {
          clearStoredSession();
          setUser(null);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const persist = useCallback((token: string, nextUser: User) => {
    tokenStore.set(token);
    storeUser(nextUser);
    setUser(nextUser);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await apiLogin(email, password);
      persist(res.token, res.user);
    },
    [persist],
  );

  const register = useCallback(
    async (fullName: string, email: string, password: string) => {
      const res = await apiRegister(fullName, email, password);
      persist(res.token, res.user);
    },
    [persist],
  );

  const logout = useCallback(() => {
    clearStoredSession();
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, isAuthenticated: user !== null, login, register, logout }),
    [user, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de <AuthProvider>');
  return ctx;
}
