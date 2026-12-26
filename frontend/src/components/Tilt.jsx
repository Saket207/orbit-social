import { useRef } from 'react';
import { Box } from '@mui/material';
import { motion } from '../styles.js';

// Leans towards the mouse in 3D, with a soft light that follows it. Touch screens skip it.
export default function Tilt({ max = 4, disabled = false, children, sx }) {
  const ref = useRef(null);

  function follow(event) {
    if (disabled || event.pointerType !== 'mouse') return;
    const box = ref.current.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    set(`${(0.5 - y) * max}deg`, `${(x - 0.5) * max}deg`, `${x * 100}%`, `${y * 100}%`);
  }
  function set(rx, ry, mx = '50%', my = '0%') {
    const { style } = ref.current;
    style.setProperty('--rx', rx);
    style.setProperty('--ry', ry);
    style.setProperty('--mx', mx);
    style.setProperty('--my', my);
  }

  return (
    <Box
      ref={ref}
      onPointerMove={follow}
      onPointerLeave={() => set('0deg', '0deg')}
      sx={{
        position: 'relative',
        ...motion({
          transform: 'perspective(1200px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))',
          transition: 'transform .25s ease-out',
        }),
        '&::after': {
          content: '""',
          position: 'absolute',
          inset: 0,
          borderRadius: 'inherit',
          pointerEvents: 'none',
          opacity: 0,
          transition: 'opacity .25s',
          background: 'radial-gradient(420px at var(--mx, 50%) var(--my, 0%), #ffffff40, transparent)',
        },
        '@media (hover: hover)': { '&:hover::after': { opacity: disabled ? 0 : 1 } },
        ...sx,
      }}
    >
      {children}
    </Box>
  );
}
