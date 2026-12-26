import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api/client.js';

// Which request each tab of the feed makes.
const VIEW_PARAMS = {
  all: { sort: 'latest' },
  liked: { sort: 'likes' },
  discussed: { sort: 'comments' },
  mine: { sort: 'latest', mine: 'true' },
};

// Loads the feed one page at a time and holds the posts on screen.
export function useFeed(view, userId) {
  const [posts, setPosts] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [cursor, setCursor] = useState(null);
  const controller = useRef(null);

  const load = useCallback(
    async (from) => {
      // Cancel an older request, so a slow reply for another tab cannot overwrite this one.
      controller.current?.abort();
      const current = new AbortController();
      controller.current = current;
      setStatus('loading');
      if (!from) setPosts([]);

      try {
        const params = { ...VIEW_PARAMS[view], ...(from && { cursor: from }) };
        const data = await api.getFeed(params, current.signal);
        setPosts((old) => {
          if (!from) return data.posts;
          // Counts can change while scrolling and move a post between pages, so skip repeats.
          const seen = new Set(old.map((p) => p._id));
          return [...old, ...data.posts.filter((p) => !seen.has(p._id))];
        });
        setCursor(data.nextCursor);
        setStatus('ready');
      } catch (err) {
        if (err.name !== 'AbortError') setStatus('error');
      }
    },
    [view]
  );

  // Start again when the tab changes or when someone logs in or out.
  useEffect(() => {
    setCursor(null);
    load(null);
    return () => controller.current?.abort();
  }, [load, userId]);

  return {
    posts,
    status,
    hasMore: Boolean(cursor),
    loadMore: () => load(cursor),
    retry: () => load(posts.length ? cursor : null),
    addPost: (post) => setPosts((old) => [post, ...old]),
    removePost: (id) => setPosts((old) => old.filter((p) => p._id !== id)),
    updatePost: (id, changes) =>
      setPosts((old) => old.map((p) => (p._id === id ? { ...p, ...changes } : p))),
  };
}
