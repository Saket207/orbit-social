import { useEffect, useState } from 'react';
import {
  Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, List, ListItem,
  ListItemAvatar, ListItemText, Typography,
} from '@mui/material';
import { api } from '../api/client.js';
import UserAvatar from './UserAvatar.jsx';

export default function LikersDialog({ postId, onClose }) {
  const [names, setNames] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getLikes(postId)
      .then((data) => setNames(data.usernames))
      .catch((err) => setError(err.message));
  }, [postId]);

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs" aria-labelledby="likers-title">
      <DialogTitle id="likers-title" sx={{ fontWeight: 700 }}>Liked by</DialogTitle>
      <DialogContent>
        {error && <Typography color="error">{error}</Typography>}
        {!names && !error && <CircularProgress size={26} sx={{ display: 'block', mx: 'auto' }} />}
        <List disablePadding>
          {names?.map((name) => (
            <ListItem key={name} disableGutters>
              <ListItemAvatar><UserAvatar username={name} size={36} /></ListItemAvatar>
              <ListItemText primary={name} />
            </ListItem>
          ))}
        </List>
      </DialogContent>
      <DialogActions><Button onClick={onClose}>Close</Button></DialogActions>
    </Dialog>
  );
}
