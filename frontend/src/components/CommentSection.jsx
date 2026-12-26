import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, CircularProgress, IconButton, InputBase, Link, Typography } from '@mui/material';
import DeleteIcon from '@mui/icons-material/DeleteOutlineRounded';
import SendIcon from '@mui/icons-material/SendRounded';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { timeAgo } from '../utils/time.js';
import RichText from './RichText.jsx';
import Stamp from './Stamp.jsx';

// Comments are fetched only when someone opens them, which keeps the feed light.
export default function CommentSection({ post, onCountChange }) {
  const { user, requireLogin } = useAuth();
  const [comments, setComments] = useState(null);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .getComments(post._id)
      .then((data) => active && setComments(data.comments))
      .catch((err) => active && setError(err.message));
    return () => {
      active = false;
    };
  }, [post._id]);

  async function send(event) {
    event.preventDefault();
    const value = text.trim();
    if (!value || sending || !requireLogin()) return;

    // Show the comment straight away, then swap in the saved one.
    const draft = { _id: 'draft', username: user.username, text: value, createdAt: new Date() };
    setComments((old) => [...(old ?? []), draft]);
    setText('');
    setError('');
    setSending(true);
    try {
      const { comment, commentsCount } = await api.addComment(post._id, value);
      setComments((old) => old.map((c) => (c._id === 'draft' ? comment : c)));
      onCountChange(commentsCount);
    } catch (err) {
      setComments((old) => old.filter((c) => c._id !== 'draft'));
      setText(value); // give the text back so nothing is lost
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  // The writer of a comment can delete it, and so can the author of the post.
  async function remove(comment) {
    const before = comments;
    setComments((old) => old.filter((c) => c._id !== comment._id));
    try {
      const { commentsCount } = await api.deleteComment(post._id, comment._id);
      onCountChange(commentsCount);
    } catch (err) {
      setComments(before);
      setError(err.message);
    }
  }

  return (
    <Box sx={{ px: 1.25, pt: 1, pb: 1.25 }}>
      {!comments && !error && <CircularProgress size={22} sx={{ display: 'block', mx: 'auto', my: 1 }} />}
      {comments?.length === 0 && (
        <Typography color="text.secondary" sx={{ mb: 1.5 }}>No comments yet. Be the first.</Typography>
      )}

      <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, maxHeight: 360, overflowY: 'auto' }}>
        {comments?.map((comment) => (
          <Box component="li" key={comment._id} sx={{ display: 'flex', gap: 1.25, pb: 1.5, opacity: comment._id === 'draft' ? 0.6 : 1 }}>
            <Stamp username={comment.username} art={comment.username === user?.username ? user.stamp : comment.stamp} size={30} />
            <Box sx={{ minWidth: 0, flexGrow: 1 }}>
              <Typography variant="body2" color="text.secondary">
                <Link component={RouterLink} to={`/u/${comment.username}`} color="text.primary" underline="hover" sx={{ fontWeight: 700 }}>
                  {comment.username}
                </Link>{' '}
                {timeAgo(comment.createdAt)}
              </Typography>
              <Typography sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', lineHeight: 1.4 }}>
                <RichText text={comment.text} />
              </Typography>
            </Box>
            {comment._id !== 'draft' && user && (user.id === comment.user || user.id === post.author) && (
              <IconButton size="small" aria-label={`Delete comment by ${comment.username}`} onClick={() => remove(comment)} sx={{ alignSelf: 'flex-start' }}>
                <DeleteIcon fontSize="small" />
              </IconButton>
            )}
          </Box>
        ))}
      </Box>

      {error && <Typography role="alert" variant="body2" color="error" sx={{ mb: 1 }}>{error}</Typography>}

      <Box component="form" onSubmit={send} sx={{ display: 'flex', alignItems: 'center', border: 2, borderColor: 'divider', borderRadius: 999, pl: 2, pr: 0.5, '&:focus-within': { borderColor: 'primary.main' } }}>
        <InputBase
          fullWidth
          placeholder="Write a comment"
          value={text}
          onChange={(e) => setText(e.target.value)}
          inputProps={{ maxLength: 500, 'aria-label': 'Write a comment' }}
          sx={{ minHeight: 42 }}
        />
        <IconButton type="submit" color="primary" aria-label="Send comment" disabled={!text.trim() || sending}>
          <SendIcon />
        </IconButton>
      </Box>
    </Box>
  );
}
