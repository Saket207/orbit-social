import { useEffect, useRef, useState } from 'react';
import { Box, Button, Card, Skeleton, Typography } from '@mui/material';
import PostCard from './PostCard.jsx';

export default function FeedList({ feed, emptyText, onCreate }) {
  const { posts, status, hasMore, loadMore, retry, updatePost, removePost } = feed;
  const bottom = useRef(null);

  // Infinite scroll: load the next page when the end of the list is 600px away.
  useEffect(() => {
    if (!hasMore || status !== 'ready') return;
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && loadMore(),
      { rootMargin: '600px' }
    );
    observer.observe(bottom.current);
    return () => observer.disconnect();
  }, [hasMore, status, loadMore]);

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      {posts.map((post) => (
        <PostCard
          key={post._id}
          post={post}
          onUpdate={(changes) => updatePost(post._id, changes)}
          onRemove={() => removePost(post._id)}
        />
      ))}

      {status === 'loading' && <LoadingCards count={posts.length ? 1 : 3} />}

      {status === 'error' && (
        <Card sx={{ p: 3, textAlign: 'center' }}>
          <Typography sx={{ mb: 1.5 }}>Posts could not be loaded.</Typography>
          <Button variant="outlined" onClick={retry}>Try again</Button>
        </Card>
      )}

      {status === 'ready' && posts.length === 0 && (
        <Card sx={{ p: 4, textAlign: 'center' }}>
          <Typography sx={{ mb: 2 }}>{emptyText}</Typography>
          <Button variant="contained" onClick={onCreate}>Create a post</Button>
        </Card>
      )}

      <div ref={bottom} />
    </Box>
  );
}

function LoadingCards({ count }) {
  const [slow, setSlow] = useState(false);

  // Render's free plan sleeps when unused, and the first visit takes about a minute.
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 5000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      {slow && (
        <Typography role="status" color="text.secondary" sx={{ textAlign: 'center' }}>
          Waking up the server. The first visit can take about a minute.
        </Typography>
      )}
      {Array.from({ length: count }, (_, i) => (
        <Card key={i} aria-hidden sx={{ p: 2 }}>
          <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
            <Skeleton variant="circular" width={42} height={42} />
            <Skeleton width={130} height={24} />
          </Box>
          <Skeleton sx={{ mt: 1.5 }} />
          <Skeleton width="70%" />
        </Card>
      ))}
    </>
  );
}
