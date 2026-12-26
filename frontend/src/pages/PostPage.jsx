import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Box, Button, Card, CircularProgress, Typography } from '@mui/material';
import BackIcon from '@mui/icons-material/ArrowBackRounded';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import PostCard from '../components/PostCard.jsx';

// One post on its own page, for links that people share.
export default function PostPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setPost(null);
    setError('');
    api
      .getPost(id)
      .then((data) => {
        if (!active) return;
        setPost(data.post);
        document.title = `${data.post.username} on Orbit`;
      })
      .catch((err) => active && setError(err.message));
    return () => {
      active = false;
    };
  }, [id, user?.id]);

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2 }}>
      <Button component={Link} to="/" startIcon={<BackIcon />} sx={{ justifySelf: 'start', px: 1 }}>All posts</Button>
      {error && <Card elevation={0} sx={{ p: 4, textAlign: 'center' }}><Typography>{error}</Typography></Card>}
      {!post && !error && <CircularProgress sx={{ mx: 'auto', my: 6 }} />}
      {post && (
        <PostCard
          post={post}
          startOpen
          onUpdate={(changes) => setPost((old) => ({ ...old, ...changes }))}
          onRemove={() => navigate('/')}
        />
      )}
    </Box>
  );
}
