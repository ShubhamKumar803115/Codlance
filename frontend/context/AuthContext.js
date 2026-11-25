'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import { api, tokenStore } from '@/lib/api';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!tokenStore.get()) { setLoading(false); return; }
    api('/auth/me').then((d) => setUser(d.user)).catch(() => tokenStore.clear()).finally(() => setLoading(false));
  }, []);

  const accept = (d) => { tokenStore.set(d.token); setUser(d.user); return d.user; };
  const login = async (email, password) => accept(await api('/auth/login', { method: 'POST', body: { email, password } }));
  const register = async (name, email, password) => accept(await api('/auth/register', { method: 'POST', body: { name, email, password } }));
  const logout = () => { tokenStore.clear(); setUser(null); };

  return <Ctx.Provider value={{ user, loading, login, register, logout, setUser }}>{children}</Ctx.Provider>;
}
