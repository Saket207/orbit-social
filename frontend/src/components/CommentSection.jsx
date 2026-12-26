import { useEffect, useState } from 'react';
import { Box, CircularProgress, IconButton, InputBase, Typography } from '@mui/material';
import SendIcon from '@mui/icons-material/SendRounded';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { timeAgo } from '../utils/time.js';
import UserAvatar from './UserAvatar.jsx';

// Comments are fetched only when someone opens them, which keeps the feed light.
export default function CommentSection({ postId, onCountChange }) {
  const { user, requireLogin } = useAuth();
  const [comments, setComments] = useState(null);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .getComments(postId)
      .then((data) => active && setComments(data.comments))
      .catch((err) => active && setError(err.message));
    return () => {
      active = false;
    };
  }, [postId]);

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
      const { comment, commentsCount } = await api.addComment(postId, value);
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

  return (
    <Box sx={{ borderTop: 1, borderColor: 'divider', px: 2, py: 1.5 }}>
      {!comments && !error && <CircularProgress size={22} sx={{ display: 'block', mx: 'auto', my: 1 }} />}
      {comments?.length === 0 && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          No comments yet. Be the first.
        </Typography>
      )}

      <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, maxHeight: 340, overflowY: 'auto' }}>
        {comments?.map((comment) => (
          <Box component="li" key={comment._id} sx={{ display: 'flex', gap: 1.25, mb: 1.5, opacity: comment._id === 'draft' ? 0.6 : 1 }}>
            <UserAvatar username={comment.username} size={32} />
            <Box sx={{ minWidth: 0, flexGrow: 1 }}>
              <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Box component="strong" sx={{ color: 'text.primary' }}>{comment.username}</Box>
                {timeAgo(comment.createdAt)}
              </Typography>
              <Typography sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', fontSize: 15 }}>
                {comment.text}
              </Typography>
            </Box>
          </Box>
        ))}
      </Box>

      {error && <Typography role="alert" variant="body2" color="error" sx={{ mb: 1 }}>{error}</Typography>}

      <Box component="form" onSubmit={send} sx={{ display: 'flex', alignItems: 'center', bgcolor: 'background.default', borderRadius: 6, pl: 2, pr: 0.5 }}>
        <InputBase
          fullWidth
          placeholder="Write a comment"
          value={text}
          onChange={(e) => setText(e.target.value)}
          inputProps={{ maxLength: 500, 'aria-label': 'Write a comment' }}
          sx={{ minHeight: 44 }}
        />
        <IconButton type="submit" color="primary" aria-label="Send comment" disabled={!text.trim() || sending}>
          <SendIcon />
        </IconButton>
      </Box>
    </Box>
  );
}
