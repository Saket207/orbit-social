import { useEffect, useRef, useState } from 'react';
import {
  Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, TextField, Typography,
  useMediaQuery,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/CloseRounded';
import PhotoIcon from '@mui/icons-material/AddPhotoAlternateRounded';
import { api } from '../api/client.js';
import { shrinkImage } from '../utils/image.js';

const MAX_TEXT = 1000;

export default function CreatePostDialog({ open, onClose, onCreated }) {
  const [text, setText] = useState('');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const fileInput = useRef(null);
  const fullScreen = useMediaQuery((theme) => theme.breakpoints.down('sm'));

  // Show the chosen image, and free its memory when it changes.
  useEffect(() => {
    if (!image) {
      setPreview('');
      return undefined;
    }
    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  async function pickImage(event) {
    const file = event.target.files[0];
    event.target.value = ''; // so the same file can be chosen again
    if (!file) return;
    setError('');
    setBusy(true);
    try {
      setImage(await shrinkImage(file));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function submit() {
    setBusy(true);
    setError('');
    try {
      const form = new FormData();
      form.append('text', text.trim());
      if (image) form.append('image', image);
      const { post } = await api.createPost(form);
      setText('');
      setImage(null);
      onCreated(post);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog
      open={open}
      onClose={busy ? undefined : onClose}
      fullScreen={fullScreen}
      fullWidth
      maxWidth="sm"
      aria-labelledby="create-title"
    >
      <DialogTitle id="create-title" sx={{ fontWeight: 700, display: 'flex', alignItems: 'center' }}>
        <Box sx={{ flexGrow: 1 }}>Create post</Box>
        <IconButton aria-label="Close" onClick={onClose} disabled={busy} edge="end">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent>
        <TextField
          autoFocus
          fullWidth
          multiline
          minRows={4}
          maxRows={12}
          variant="standard"
          placeholder="What's on your mind?"
          value={text}
          onChange={(e) => setText(e.target.value)}
          slotProps={{
            input: { disableUnderline: true, sx: { fontSize: 18 } },
            htmlInput: { maxLength: MAX_TEXT, 'aria-label': 'Post text' },
          }}
        />
        {preview && (
          <Box sx={{ position: 'relative', mt: 1 }}>
            <Box
              component="img"
              src={preview}
              alt="Selected photo"
              sx={{ width: '100%', maxHeight: 360, objectFit: 'contain', borderRadius: '14px', bgcolor: 'background.default', display: 'block' }}
            />
            <IconButton
              aria-label="Remove photo"
              onClick={() => setImage(null)}
              sx={{ position: 'absolute', top: 8, right: 8, bgcolor: '#1b2140cc', color: '#fff', '&:hover': { bgcolor: '#1b2140' } }}
            >
              <CloseIcon />
            </IconButton>
          </Box>
        )}
        {error && <Typography role="alert" color="error" sx={{ mt: 1.5 }}>{error}</Typography>}
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2, borderTop: 1, borderColor: 'divider' }}>
        <input ref={fileInput} type="file" accept="image/*" hidden onChange={pickImage} />
        <Button startIcon={<PhotoIcon />} onClick={() => fileInput.current.click()} disabled={busy}>
          {image ? 'Change photo' : 'Add photo'}
        </Button>
        <Typography variant="body2" color="text.secondary" sx={{ ml: 'auto !important', mr: 1 }}>
          {text.length}/{MAX_TEXT}
        </Typography>
        {/* Either text or a photo is enough */}
        <Button variant="contained" onClick={submit} loading={busy} disabled={!text.trim() && !image}>
          Post
        </Button>
      </DialogActions>
    </Dialog>
  );
}
