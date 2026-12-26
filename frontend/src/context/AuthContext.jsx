import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, loadSession, saveSession, setUnauthorizedHandler } from '../api/client.js';
import { useToast } from './ToastContext.jsx';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => loadSession()?.user ?? null);
  const [following, setFollowing] = useState([]); // ids of the people I follow
  const [unread, setUnread] = useState(0);
  const navigate = useNavigate();
  const toast = useToast();

  const setSession = useCallback((session) => {
    saveSession(session);
    setUser(session?.user ?? null);
    if (!session) {
      setFollowing([]);
      setUnread(0);
    }
  }, []);

  // Keeps the saved login in step after the profile changes.
  const updateUser = useCallback((changes) => {
    const session = loadSession();
    if (!session) return;
    const next = { ...session.user, ...changes };
    saveSession({ ...session, user: next });
    setUser(next);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setSession(null);
      navigate('/login');
    });
  }, [navigate, setSession]);

  // The profile, follows and unread count come from the server, so they match on every device.
  const userId = user?.id;
  useEffect(() => {
    if (!userId) return undefined;
    let active = true;
    const refresh = () =>
      api
        .getMe()
        .then((me) => {
          if (!active) return;
          updateUser(me.user);
          setFollowing(me.following);
          setUnread(me.unread);
        })
        .catch(() => {}); // not worth a message: the feed shows its own error
    refresh();
    const timer = setInterval(() => document.hidden || refresh(), 60_000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [userId, updateUser]);

  const value = useMemo(() => {
    // For actions that need an account. Returns false and opens the login page if there is none.
    const requireLogin = () => {
      if (user) return true;
      toast('Log in to do that', 'info');
      navigate('/login');
      return false;
    };

    return {
      user,
      following,
      unread,
      updateUser,
      requireLogin,
      clearUnread: () => setUnread(0),
      login: async (form) => setSession(await api.login(form)),
      signup: async (form) => setSession(await api.signup(form)),
      startDemo: async () => setSession(await api.demo()),
      logout: () => {
        setSession(null);
        navigate('/');
      },
      // Shows the change at once and takes it back if the request fails.
      toggleFollow: async ({ _id, username }) => {
        if (!requireLogin()) return null;
        const on = !following.includes(_id);
        const change = (add) =>
          setFollowing((ids) => (add ? [...ids, _id] : ids.filter((id) => id !== _id)));
        change(on);
        try {
          return await api.setFollow(username, on);
        } catch (err) {
          change(!on);
          toast(err.message, 'error');
          return null;
        }
      },
    };
  }, [user, following, unread, navigate, setSession, updateUser, toast]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
