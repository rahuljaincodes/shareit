import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { api } from './api';
import { User, AuthResponse } from './types';
import { onConnectionChange, syncPendingExpenses, isOnline } from './offlineStore';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isOnline: boolean;
  pendingSyncCount: number;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  syncNow: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('shareit_token'));
  const [isLoading, setIsLoading] = useState(true);
  const [online, setOnline] = useState(isOnline());
  const [pendingSyncCount, setPendingSyncCount] = useState(0);

  // Load user on mount
  useEffect(() => {
    if (token) {
      api.auth.me()
        .then((u) => setUser(u as User))
        .catch(() => {
          localStorage.removeItem('shareit_token');
          setToken(null);
        })
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, [token]);

  // Listen for online/offline
  useEffect(() => {
    onConnectionChange((isNowOnline) => {
      setOnline(isNowOnline);
      if (isNowOnline) {
        syncPendingExpenses().then(({ synced }) => {
          if (synced > 0) {
            setPendingSyncCount((prev) => Math.max(0, prev - synced));
          }
        });
      }
    });
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = (await api.auth.login({ email, password })) as AuthResponse;
    localStorage.setItem('shareit_token', res.token);
    setToken(res.token);
    setUser(res.user);
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const res = (await api.auth.register({ name, email, password })) as AuthResponse;
    localStorage.setItem('shareit_token', res.token);
    setToken(res.token);
    setUser(res.user);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('shareit_token');
    setToken(null);
    setUser(null);
  }, []);

  const syncNow = useCallback(async () => {
    const { synced } = await syncPendingExpenses();
    setPendingSyncCount((prev) => Math.max(0, prev - synced));
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        isLoading,
        isOnline: online,
        pendingSyncCount,
        login,
        register,
        logout,
        syncNow,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
