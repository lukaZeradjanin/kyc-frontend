import React from 'react';
import { createContext, use, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { AuthUser, UserRole } from './types';

interface AuthContextValue {
  user: AuthUser | null;
  login: (username: string, role: UserRole) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const STORAGE_KEY = 'kyc_auth_token';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    const token = window.localStorage.getItem(STORAGE_KEY);
    if (token) {
      try {
        const parsed = JSON.parse(atob(token)) as AuthUser;
        setUser(parsed);
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, []);

  const login = (username: string, role: UserRole) => {
    const payload: AuthUser = { username, role };
    const token = btoa(JSON.stringify(payload));
    window.localStorage.setItem(STORAGE_KEY, token);
    setUser(payload);
  };

  const logout = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = use(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

