import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import PostDialog from '../components/PostDialog.jsx';
import { useAuth } from './AuthContext.jsx';
import { useToast } from './ToastContext.jsx';

const ComposeContext = createContext(null);
export const useCompose = () => useContext(ComposeContext);

// The "write a postcard" dialog can be opened from any page.
export function ComposeProvider({ children }) {
  const { user, requireLogin } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const [open, setOpen] = useState(false);
  const [newPost, setNewPost] = useState(null);

  function handleDone(post) {
    setOpen(false);
    toast('Posted');
    // These two pages show a new post at the top. From any other page, go to the feed.
    const staysHere = (pathname === '/' && !search) || pathname === `/u/${user.username}`;
    if (staysHere) {
      setNewPost(post);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate('/');
    }
  }

  const openCompose = useCallback(() => requireLogin() && setOpen(true), [requireLogin]);
  const value = useMemo(
    () => ({ openCompose, newPost, clearNewPost: () => setNewPost(null) }),
    [openCompose, newPost]
  );

  return (
    <ComposeContext.Provider value={value}>
      {children}
      {open && <PostDialog onClose={() => setOpen(false)} onDone={handleDone} />}
    </ComposeContext.Provider>
  );
}

// For pages that list my new posts: puts one at the top as soon as it is sent.
export function useNewPost(addPost) {
  const { newPost, clearNewPost } = useCompose();
  useEffect(() => {
    if (!newPost) return;
    addPost(newPost);
    clearNewPost();
  }, [newPost, addPost, clearNewPost]);
}
