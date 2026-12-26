import { useState } from 'react';
import { Box, Button } from '@mui/material';
import { keyframes } from '@mui/material/styles';
import HeartIcon from '@mui/icons-material/FavoriteRounded';
import HeartOutlineIcon from '@mui/icons-material/FavoriteBorderRounded';

const pop = keyframes`0% { transform: scale(.5) } 55% { transform: scale(1.3) } 100% { transform: scale(1) }`;
const fly = keyframes`
  0% { transform: rotate(var(--angle)) translateY(-6px) scale(1); opacity: 1 }
  100% { transform: rotate(var(--angle)) translateY(-22px) scale(.2); opacity: 0 }`;
const rollUp = keyframes`from { transform: translateY(70%); opacity: 0 }`;
const rollDown = keyframes`from { transform: translateY(-70%); opacity: 0 }`;

const DOTS = Array.from({ length: 8 }, (_, i) => ({
  angle: `${i * 45}deg`,
  color: i % 2 ? 'secondary.main' : 'error.main',
}));

export default function LikeButton({ liked, count, onClick }) {
  // Nothing should move when the page loads, only after a tap.
  const [touched, setTouched] = useState(false);
  const [previous, setPrevious] = useState({ liked, count });
  if (previous.liked !== liked) {
    setPrevious({ liked, count });
    setTouched(true);
  }

  return (
    <Button
      onClick={onClick}
      aria-pressed={liked}
      aria-label={`Like, ${count} so far`}
      sx={{ color: liked ? 'error.main' : 'text.secondary', gap: 1, px: 1.5 }}
    >
      <Box
        key={liked}
        component="span"
        sx={{
          position: 'relative',
          display: 'grid',
          placeItems: 'center',
          '@media (prefers-reduced-motion: no-preference)': touched && liked ? { animation: `${pop} .35s ease-out` } : {},
        }}
      >
        {liked ? <HeartIcon /> : <HeartOutlineIcon />}
        {touched && liked && DOTS.map((dot) => (
          <Box
            key={dot.angle}
            component="span"
            style={{ '--angle': dot.angle }}
            sx={{
              position: 'absolute',
              width: 6,
              height: 6,
              borderRadius: '50%',
              bgcolor: dot.color,
              opacity: 0,
              pointerEvents: 'none',
              '@media (prefers-reduced-motion: no-preference)': { animation: `${fly} .5s ease-out` },
            }}
          />
        ))}
      </Box>
      <Box
        key={count}
        component="span"
        sx={{
          display: 'inline-block',
          fontVariantNumeric: 'tabular-nums',
          '@media (prefers-reduced-motion: no-preference)': touched
            ? { animation: `${liked ? rollUp : rollDown} .22s ease-out` }
            : {},
        }}
      >
        {count}
      </Box>
    </Button>
  );
}
