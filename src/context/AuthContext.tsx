import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { AdminUser } from '../types';
import { ADMIN_ACCOUNT_CONFIG } from '../config/adminAccount';

const SESSION_KEY = 'pita_rske_session_v3';

interface AuthContextValue {
  currentUser: AdminUser | null;
  login: (identifier: string, password: string) => { ok: boolean; message: string };
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isSignedIn, setIsSignedIn] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(SESSION_KEY) === ADMIN_ACCOUNT_CONFIG.id;
    } catch {
      return false;
    }
  });

  const currentUser = useMemo<AdminUser | null>(() => {
    if (!isSignedIn) return null;
    return {
      id: ADMIN_ACCOUNT_CONFIG.id,
      name: ADMIN_ACCOUNT_CONFIG.name,
      email: ADMIN_ACCOUNT_CONFIG.email,
      username: ADMIN_ACCOUNT_CONFIG.username,
      roleLabel: ADMIN_ACCOUNT_CONFIG.roleLabel,
    };
  }, [isSignedIn]);

  const login = useCallback((identifier: string, password: string) => {
    const cleanId = identifier.trim().toLowerCase();
    const matchesUser =
      cleanId === ADMIN_ACCOUNT_CONFIG.email.toLowerCase() ||
      cleanId === ADMIN_ACCOUNT_CONFIG.username.toLowerCase();

    if (!matchesUser || password !== ADMIN_ACCOUNT_CONFIG.password) {
      return {
        ok: false,
        message: 'Email/username atau kata sandi admin tidak sesuai.',
      };
    }

    setIsSignedIn(true);
    try {
      window.localStorage.setItem(SESSION_KEY, ADMIN_ACCOUNT_CONFIG.id);
    } catch {
      // ignore
    }
    return { ok: true, message: `Selamat datang, ${ADMIN_ACCOUNT_CONFIG.name}` };
  }, []);

  const logout = useCallback(() => {
    setIsSignedIn(false);
    try {
      window.localStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ currentUser, login, logout }),
    [currentUser, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
