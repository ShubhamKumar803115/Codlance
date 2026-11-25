'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { api, tokenStore } from '@/lib/api';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const { data: session, status } = useSession();

  useEffect(() => {
    const run = async () => {
      // 1. Agar pehle se apna JWT hai, to wahi use karo
      if (tokenStore.get()) {
        try {
          const d = await api('/auth/me');
          setUser(d.user);
        } catch { tokenStore.clear(); }
        setLoading(false);
        return;
      }
      // 2. Agar Google/GitHub se NextAuth session hai, to usko JWT me badlo
      if (status === 'authenticated' && session?.user?.email) {
        try {
          const d = await api('/auth/social', {
            method: 'POST',
            body: { name: session.user.name, email: session.user.email, avatar: session.user.image }
          });
          tokenStore.set(d.token);
          setUser(d.user);
        } catch (e) { console.error('Social login failed', e); }
        setLoading(false);
        return;
      }
      // 3. Kuch bhi nahi hai
      if (status !== 'loading') setLoading(false);
    };
    run();
  }, [session, status]);

  const accept = (d) => { tokenStore.set(d.token); setUser(d.user); return d.user; };
  const login = async (email, password) => accept(await api('/auth/login', { method: 'POST', body: { email, password } }));
  const register = async (name, email, password) => accept(await api('/auth/register', { method: 'POST', body: { name, email, password } }));
  const logout = () => { tokenStore.clear(); setUser(null); signOut({ redirect: false }); };

  return <Ctx.Provider value={{ user, loading, login, register, logout, setUser }}>{children}</Ctx.Provider>;
}