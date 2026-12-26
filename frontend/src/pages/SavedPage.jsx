import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { Box, Typography } from '@mui/material';
import { useAuth } from '../context/AuthContext.jsx';
import { useFeed } from '../hooks/useFeed.js';
import FeedList from '../components/FeedList.jsx';

export default function SavedPage() {
  const { user } = useAuth();
  return user ? <Saved userId={user.id} /> : <Navigate to="/login" replace />;
}

function Saved({ userId }) {
  const feed = useFeed({ list: 'saved' }, userId);
  useEffect(() => {
    document.title = 'Saved posts on Orbit';
  }, []);
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5 }}>
      <div>
        <Typography variant="h1">Saved</Typography>
        <Typography color="text.secondary" sx={{ mt: 0.5 }}>Only you can see this page.</Typography>
      </div>
      <FeedList feed={feed} emptyText="Tap the bookmark on a post to keep it here." />
    </Box>
  );
}
