import { useRef, useState } from 'react';
import { Box } from '@mui/material';
import { keyframes } from '@mui/material/styles';
import HeartIcon from '@mui/icons-material/FavoriteRounded';
import { imageUrl } from '../api/client.js';

const flash = keyframes`
  0% { transform: scale(.4); opacity: 0 }
  25% { transform: scale(1.1); opacity: 1 }
  70% { transform: scale(1); opacity: 1 }
  100% { transform: scale(1); opacity: 0 }`;

// Tap the photo twice to like the post. The Like button does the same for keyboard users.
export default function PostImage({ post, onDoubleTap }) {
  const lastTap = useRef(0);
  const [hearts, setHearts] = useState(0);

  // Phones do not always send a double-click event, so two quick taps are timed here.
  function handleTap() {
    const now = Date.now();
    if (now - lastTap.current < 300) {
      lastTap.current = 0;
      if (onDoubleTap()) setHearts((n) => n + 1);
    } else {
      lastTap.current = now;
    }
  }

  return (
    <Box
      onClick={handleTap}
      sx={{
        position: 'relative',
        mx: 2,
        mt: 1.5,
        borderRadius: '14px',
        overflow: 'hidden',
        border: 1,
        borderColor: 'divider',
        bgcolor: 'background.default',
        touchAction: 'manipulation',
        userSelect: 'none',
      }}
    >
      <Box
        component="img"
        src={imageUrl(post._id)}
        alt={`Shared by ${post.username}`}
        loading="lazy"
        sx={{ display: 'block', width: '100%', minHeight: 160, maxHeight: 520, objectFit: 'contain' }}
      />
      {hearts > 0 && (
        <HeartIcon
          key={hearts}
          aria-hidden
          sx={{
            position: 'absolute',
            inset: 0,
            m: 'auto',
            fontSize: 110,
            color: '#fff',
            filter: 'drop-shadow(0 3px 12px #1b214080)',
            opacity: 0,
            pointerEvents: 'none',
            animation: `${flash} .8s ease-out`,
          }}
        />
      )}
    </Box>
  );
}
