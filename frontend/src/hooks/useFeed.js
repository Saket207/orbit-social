import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api/client.js';

// Loads a list of posts one page at a time and holds the posts on screen.
// `params` says which list, for example { sort: 'likes' } or { author: 'asha' }.
export function useFeed(params, userId) {
  const query = JSON.stringify(params); // text, so that an equal object doesn't cause a reload
  const [posts, setPosts] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [cursor, setCursor] = useState(null);
  const controller = useRef(null);

  const load = useCallback(
    async (from) => {
      // Cancel an older request, so a slow reply for another list cannot overwrite this one.
      controller.current?.abort();
      const current = new AbortController();
      controller.current = current;
      setStatus('loading');
      if (!from) setPosts([]);

      try {
        const data = await api.getFeed({ ...JSON.parse(query), ...(from && { cursor: from }) }, current.signal);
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
    [query]
  );

  // Start again when the list changes or when someone logs in or out.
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
    addPost: (post) => setPosts((old) => [post, ...old.filter((p) => p._id !== post._id)]),
    removePost: (id) => setPosts((old) => old.filter((p) => p._id !== id)),
    updatePost: (id, changes) =>
      setPosts((old) => old.map((p) => (p._id === id ? { ...p, ...changes } : p))),
  };
}
