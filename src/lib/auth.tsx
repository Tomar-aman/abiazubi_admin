"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, getToken, setToken } from "./api";
import type { User } from "./types";

interface Ctx { user: User | null; loading: boolean; login: (email: string, password: string) => Promise<User>; logout: () => void; refresh: () => Promise<void>; setSession: (token: string) => void }
const AuthContext = createContext<Ctx>(null as unknown as Ctx);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  // only wait for /me when there is a stored session
  const [loading, setLoading] = useState(() => !!getToken());

  const refresh = useCallback(async () => {
    const me = getToken() ? await api<User>("/api/auth/me").catch(() => { setToken(null); return null; }) : null;
    setUser(me);
    setLoading(false);
  }, []);

  const logout = useCallback(() => { setToken(null); setUser(null); }, []);

  useEffect(() => {
    if (getToken()) {
      api<User>("/api/auth/me")
        .then(setUser)
        .catch(() => setToken(null))
        .finally(() => setLoading(false));
    }
    const onLogout = () => logout();
    window.addEventListener("ur:logout", onLogout);
    return () => window.removeEventListener("ur:logout", onLogout);
  }, [logout]);

  const login = async (email: string, password: string) => {
    const r = await api<{ token: string; user: User }>("/api/auth/login", { body: { email, password } });
    setToken(r.token);
    setUser(r.user);
    return r.user;
  };

  return <AuthContext.Provider value={{ user, loading, login, logout, refresh, setSession: setToken }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
