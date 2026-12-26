import { useEffect, useRef, useState } from 'react';
import { Box, Button, ButtonBase, Dialog, IconButton, InputBase, Typography, useMediaQuery } from '@mui/material';
import { keyframes } from '@mui/material/styles';
import CloseIcon from '@mui/icons-material/CloseRounded';
import PhotoIcon from '@mui/icons-material/AddPhotoAlternateRounded';
import FlipIcon from '@mui/icons-material/FlipCameraAndroidRounded';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { focusRing, motion } from '../styles.js';
import { ink } from '../theme.js';
import { shrinkImage } from '../utils/image.js';
import { DESIGNS, EXAMPLES, getDesign, PRINTS, printUrl } from '../utils/postcards.js';
import Stamp from './Stamp.jsx';

const MAX_TEXT = 1000;
const FLY_TIME = 650;

const flyAway = keyframes`
  30% { transform: translate(-2%, 5%) rotateZ(-4deg) scale(.94) }
  100% { transform: translate(70vw, -90vh) rotateX(50deg) rotateY(-50deg) rotateZ(26deg) scale(.25); opacity: .7 }`;

// Writes a new postcard, or edits the text of `post`. The card has two sides:
// the message on the front and the picture on the back. A button turns it over.
export default function PostDialog({ post, onClose, onDone }) {
  const { user } = useAuth();
  const [text, setText] = useState(post?.text ?? '');
  const [designId, setDesignId] = useState(post?.design ?? 'paper');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [flipped, setFlipped] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [nextExample, setNextExample] = useState(0);
  const fileInput = useRef(null);
  const fullScreen = useMediaQuery((theme) => theme.breakpoints.down('sm'));
  const design = getDesign(designId);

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

  // Runs a slow step with the buttons off, and shows its error if it fails.
  async function run(step) {
    setBusy(true);
    setError('');
    try {
      await step();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function pickFile(event) {
    const file = event.target.files[0];
    event.target.value = ''; // so the same file can be chosen again
    if (!file) return;
    run(async () => {
      setImage(await shrinkImage(file));
      setFlipped(false);
    });
  }

  const pickPrint = (id) =>
    run(async () => {
      const res = await fetch(printUrl(id));
      if (!res.ok) throw new Error('That picture could not be loaded. Try again.');
      setImage(new File([await res.blob()], `${id}.jpg`, { type: 'image/jpeg' }));
      setFlipped(false);
    });

  function fillExample() {
    const example = EXAMPLES[nextExample];
    setNextExample((nextExample + 1) % EXAMPLES.length);
    setText(example.text);
    setDesignId(example.design);
    pickPrint(example.print);
  }

  const submit = () =>
    run(async () => {
      if (post) {
        onDone((await api.editPost(post._id, text.trim())).post);
        return;
      }
      const form = new FormData();
      form.append('text', text.trim());
      form.append('design', designId);
      if (image) form.append('image', image);
      const created = (await api.createPost(form)).post;
      // Let the card fly off to the feed before the dialog closes.
      setSent(true);
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        await new Promise((resolve) => setTimeout(resolve, FLY_TIME));
      }
      onDone(created);
    });

  const side = {
    gridArea: '1 / 1',
    minHeight: { xs: 300, sm: 340 },
    borderRadius: '6px',
    backfaceVisibility: 'hidden',
    boxShadow: '0 20px 40px -12px #0a0f3080',
    color: 'text.primary',
    p: 2.25,
  };

  return (
    <Dialog
      open
      onClose={busy ? undefined : onClose}
      fullScreen={fullScreen}
      fullWidth
      maxWidth="sm"
      aria-labelledby="post-dialog-title"
      slotProps={{
        paper: {
          sx: {
            bgcolor: 'background.default',
            overflowX: 'hidden',
            p: { xs: 2, sm: 3 },
            // While the card flies away, only the card is visible.
            ...(sent && { overflow: 'visible', bgcolor: 'transparent', boxShadow: 'none', '& > :not([data-card])': { visibility: 'hidden' } }),
          },
        },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <Typography id="post-dialog-title" variant="h2" sx={{ flexGrow: 1 }}>{post ? 'Edit post' : 'Write a postcard'}</Typography>
        {!post && <Button onClick={fillExample} disabled={busy} sx={{ px: 1.5 }}>Autofill</Button>}
        <IconButton aria-label="Close" onClick={onClose} disabled={busy} edge="end"><CloseIcon /></IconButton>
      </Box>

      <Box data-card sx={{ perspective: 1400, ...(sent && motion({ '& > div': { animation: `${flyAway} ${FLY_TIME}ms cubic-bezier(.6,-.1,.7,.6) forwards` } })) }}>
        <Box
          style={{ transform: flipped ? 'rotateY(180deg)' : 'none' }}
          sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', transformStyle: 'preserve-3d', ...motion({ transition: 'transform .7s cubic-bezier(.4,.1,.2,1)' }) }}
        >
          {/* Front: the message */}
          <Box
            {...{ [`data-${design.scheme}`]: '' }}
            inert={flipped}
            sx={{ ...side, ...design.sx, display: 'flex', flexDirection: 'column', ...(design.messagePadding && { pb: `${design.messagePadding}px` }) }}
          >
            <Box sx={{ display: 'flex', gap: 2 }}>
              <InputBase
                autoFocus
                multiline
                minRows={preview ? 3 : 7}
                maxRows={14}
                placeholder="What's on your mind? Add #hashtags so people can find it."
                value={text}
                onChange={(e) => setText(e.target.value)}
                inputProps={{ maxLength: MAX_TEXT, 'aria-label': 'Post text' }}
                sx={{ flexGrow: 1, alignItems: 'flex-start', fontSize: 19, lineHeight: 1.4, p: 0, '& textarea::placeholder': { opacity: 0.72 } }}
              />
              <Stamp username={user.username} art={user.stamp} size={62} />
            </Box>
            {preview && (
              <Box sx={{ position: 'relative', mt: 1.5 }}>
                <Box component="img" src={preview} alt="Selected photo" sx={{ display: 'block', width: '100%', maxHeight: 320, objectFit: 'contain', borderRadius: '3px', bgcolor: '#1a245614' }} />
                <IconButton
                  aria-label="Remove photo"
                  onClick={() => setImage(null)}
                  sx={{ position: 'absolute', top: 8, right: 8, bgcolor: '#1a2456d9', color: '#fff', '&:hover': { bgcolor: ink.navy } }}
                >
                  <CloseIcon />
                </IconButton>
              </Box>
            )}
          </Box>

          {/* Back: choose a picture */}
          <Box data-light="" inert={!flipped} sx={{ ...side, bgcolor: ink.paper, transform: 'rotateY(180deg)' }}>
            <Button fullWidth variant="contained" startIcon={<PhotoIcon />} onClick={() => fileInput.current.click()} disabled={busy}>
              Use a photo of yours
            </Button>
            <Typography sx={{ mt: 2, mb: 1, fontWeight: 700 }}>Or pick a print</Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)' }, gap: 1.25 }}>
              {PRINTS.map(({ id, label }) => (
                <ButtonBase
                  key={id}
                  aria-label={label}
                  disabled={busy}
                  onClick={() => pickPrint(id)}
                  sx={{ borderRadius: '3px', overflow: 'hidden', ...focusRing, ...motion({ transition: 'transform .2s', '&:hover': { transform: 'rotate(-2deg) scale(1.05)' } }) }}
                >
                  <Box component="img" src={printUrl(id, true)} alt="" sx={{ width: '100%', aspectRatio: '4 / 3', display: 'block' }} />
                </ButtonBase>
              ))}
            </Box>
          </Box>
        </Box>
      </Box>

      {error && <Typography role="alert" color="error" sx={{ mt: 2 }}>{error}</Typography>}

      {!post && (
        <Box role="group" aria-label="Card design" sx={{ display: 'flex', gap: 1.25, mt: 2.5, visibility: flipped ? 'hidden' : 'visible' }}>
          {DESIGNS.map(({ id, label, swatch }) => (
            <ButtonBase
              key={id}
              aria-pressed={id === designId}
              onClick={() => setDesignId(id)}
              sx={{ flexDirection: 'column', gap: 0.5, fontSize: 13, fontWeight: 700, borderRadius: 1, ...focusRing }}
            >
              <Box
                sx={{
                  width: 50,
                  height: 36,
                  borderRadius: '4px',
                  background: swatch,
                  outline: '3px solid',
                  outlineOffset: 2,
                  outlineColor: id === designId ? 'var(--mui-palette-primary-main)' : 'transparent',
                }}
              />
              {label}
            </ButtonBase>
          ))}
        </Box>
      )}

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 2.5 }}>
        <input ref={fileInput} type="file" accept="image/*" hidden onChange={pickFile} />
        {!post && (
          <Button startIcon={flipped ? <FlipIcon /> : <PhotoIcon />} onClick={() => setFlipped(!flipped)} disabled={busy} sx={{ px: 1.5 }}>
            {flipped ? 'Back to message' : preview ? 'Change picture' : 'Add picture'}
          </Button>
        )}
        <Typography variant="body2" color="text.secondary" sx={{ ml: 'auto', mr: 1 }}>{text.length}/{MAX_TEXT}</Typography>
        {/* Either text or a photo is enough */}
        <Button variant="contained" onClick={submit} loading={busy} disabled={!text.trim() && !image && !post?.hasImage}>
          {post ? 'Save' : 'Post'}
        </Button>
      </Box>
    </Dialog>
  );
}
