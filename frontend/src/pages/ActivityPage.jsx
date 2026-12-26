import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Box, Card, CircularProgress, Typography } from '@mui/material';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { focusRing } from '../styles.js';
import { timeAgo } from '../utils/time.js';
import Stamp from '../components/Stamp.jsx';

export default function ActivityPage() {
  const { user } = useAuth();
  return user ? <Activity /> : <Navigate to="/login" replace />;
}

// Likes and comments that other people left on my posts.
function Activity() {
  const { clearUnread } = useAuth();
  const [events, setEvents] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Activity on Orbit';
    let active = true;
    api
      .getActivity()
      .then((data) => {
        if (!active) return;
        setEvents(data.events);
        clearUnread();
      })
      .catch((err) => active && setError(err.message));
    return () => {
      active = false;
    };
    // Load once, when the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5 }}>
      <Typography variant="h1">Activity</Typography>
      {error && <Typography role="alert" color="error">{error}</Typography>}
      {!events && !error && <CircularProgress sx={{ mx: 'auto', my: 6 }} />}
      {events?.length === 0 && (
        <Card elevation={0} sx={{ p: 4, textAlign: 'center' }}>
          <Typography>Nothing yet. Likes and comments on your posts will show up here.</Typography>
        </Card>
      )}
      {events?.length > 0 && (
        <Card elevation={0} component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
          {events.map((event, i) => (
            <Box component="li" key={i} sx={{ '& + &': { borderTop: '2px dashed', borderColor: 'divider' } }}>
              <Box
                component={Link}
                to={`/post/${event.postId}`}
                sx={{ display: 'flex', gap: 1.5, p: 2, color: 'inherit', textDecoration: 'none', '&:hover': { bgcolor: '#7f8fd01f' }, ...focusRing }}
              >
                <Stamp username={event.username} art={event.stamp} size={40} />
                <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                  <Typography>
                    <strong>{event.username}</strong> {event.type === 'like' ? 'liked your post' : 'commented on your post'}
                  </Typography>
                  {event.text && <Typography sx={{ overflowWrap: 'anywhere' }}>"{event.text}"</Typography>}
                  <Typography noWrap variant="body2" color="text.secondary">{event.postText || 'Your photo'}</Typography>
                </Box>
                <Typography variant="body2" color="text.secondary" sx={{ flexShrink: 0 }}>{timeAgo(event.at)}</Typography>
              </Box>
            </Box>
          ))}
        </Card>
      )}
    </Box>
  );
}
