import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, loadSession, saveSession, setUnauthorizedHandler } from '../api/client.js';
import { useToast } from './ToastContext.jsx';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => loadSession()?.user ?? null);
  const navigate = useNavigate();
  const toast = useToast();

  const setSession = useCallback((session) => {
    saveSession(session);
    setUser(session?.user ?? null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setSession(null);
      navigate('/login');
    });
  }, [navigate, setSession]);

  const value = useMemo(
    () => ({
      user,
      login: async (form) => setSession(await api.login(form)),
      signup: async (form) => setSession(await api.signup(form)),
      logout: () => {
        setSession(null);
        navigate('/');
      },
      // For actions that need an account. Returns false and opens the login page if there is none.
      requireLogin: () => {
        if (user) return true;
        toast('Log in to do that', 'info');
        navigate('/login');
        return false;
      },
    }),
    [user, navigate, setSession, toast]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
