import { useEffect, useRef, useState } from 'react';
import { Box, Button, Card, Skeleton, Typography } from '@mui/material';
import { useCompose } from '../context/ComposeContext.jsx';
import PostCard from './PostCard.jsx';
import Stamp from './Stamp.jsx';

// `emptyText` is shown when there are no posts, with a button to write one if `canCreate` is set.
export default function FeedList({ feed, emptyText, canCreate = false }) {
  const { openCompose } = useCompose();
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
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2 }}>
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
        <Card elevation={0} sx={{ p: 3, textAlign: 'center' }}>
          <Typography sx={{ mb: 1.5 }}>Posts could not be loaded.</Typography>
          <Button variant="outlined" onClick={retry}>Try again</Button>
        </Card>
      )}

      {status === 'ready' && posts.length === 0 && (
        <Card elevation={0} sx={{ p: 5, textAlign: 'center' }}>
          <Stamp username="orbit" art="satellite" size={84} sx={{ mx: 'auto', mb: 2, transform: 'rotate(-6deg)' }} />
          <Typography sx={{ fontSize: 18 }}>{emptyText}</Typography>
          {canCreate && <Button variant="contained" onClick={openCompose} sx={{ mt: 2.5 }}>Write the first one</Button>}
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
        <Card key={i} elevation={0} aria-hidden sx={{ p: 2.25 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Box>
              <Skeleton width={130} height={26} />
              <Skeleton width={70} />
            </Box>
            <Skeleton variant="rectangular" width={56} height={68} />
          </Box>
          <Skeleton sx={{ mt: 1.5 }} height={26} />
          <Skeleton width="70%" height={26} />
        </Card>
      ))}
    </>
  );
}
