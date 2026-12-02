import { createContext, useContext, useEffect, useState } from 'react';
import { api, tokenStore } from '../services/api';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const run = async () => {
      if (tokenStore.get()) {
        try {
          const d = await api('/auth/me');
          setUser(d.user);
        } catch {
          tokenStore.clear();
        }
      }
      setLoading(false);
    };
    run();
  }, []);

  const accept = (d) => {
    tokenStore.set(d.token);
    setUser(d.user);
    return d.user;
  };

  const login = async (email, password) => {
    return accept(await api('/auth/login', { method: 'POST', body: { email, password } }));
  };

  const register = async (name, email, password) => {
    return accept(await api('/auth/register', { method: 'POST', body: { name, email, password } }));
  };

  const logout = () => {
    tokenStore.clear();
    setUser(null);
  };

  return (
    <Ctx.Provider value={{ user, loading, login, register, logout, setUser }}>
      {children}
    </Ctx.Provider>
  );
}
