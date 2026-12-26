import { lazy, Suspense } from 'react';
import { Box } from '@mui/material';
import { ink } from '../theme.js';

const PlanetScene = lazy(() => import('./PlanetScene.jsx'));

// A 1970s travel poster: flat sunset rings with the 3D planet in front.
// `rings` sets the middle and size of the rings, and `sceneSx` places the planet.
export default function Poster({ children, rings, sceneSx, sx }) {
  const ring = (n) => `calc(var(--ring) * ${n})`;
  return (
    <Box
      sx={{
        position: 'relative',
        overflow: 'hidden',
        color: ink.navy,
        '--at': rings.at,
        '--ring': rings.size,
        background: `radial-gradient(circle at var(--at),
          ${ink.navy} ${ring(4)}, ${ink.red} calc(${ring(4)} + .5px) ${ring(5)},
          ${ink.orange} calc(${ring(5)} + .5px) ${ring(6)}, ${ink.pink} calc(${ring(6)} + .5px) ${ring(7)},
          ${ink.marigold} calc(${ring(7)} + .5px))`,
        ...sx,
      }}
    >
      <Box sx={{ position: 'absolute', ...sceneSx }}>
        <Suspense fallback={null}><PlanetScene /></Suspense>
      </Box>
      {children}
    </Box>
  );
}
