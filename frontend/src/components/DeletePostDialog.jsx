import { useState } from 'react';
import {
  Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle,
} from '@mui/material';
import { api } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';

export default function DeletePostDialog({ postId, onClose, onDeleted }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  async function remove() {
    setBusy(true);
    try {
      await api.deletePost(postId);
      toast('Post deleted');
      onDeleted();
    } catch (err) {
      toast(err.message, 'error');
      onClose();
    }
  }

  return (
    <Dialog open onClose={busy ? undefined : onClose} aria-labelledby="delete-title">
      <DialogTitle id="delete-title" sx={{ fontWeight: 700 }}>Delete this post?</DialogTitle>
      <DialogContent>
        <DialogContentText>Its likes and comments go too. This can't be undone.</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={busy}>Cancel</Button>
        <Button onClick={remove} color="error" variant="contained" loading={busy}>Delete</Button>
      </DialogActions>
    </Dialog>
  );
}
