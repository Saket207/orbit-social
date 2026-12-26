import { Box } from '@mui/material';
import { display } from '../theme.js';

export default function Logo({ size = 34 }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, fontFamily: display, fontSize: size * 0.9, lineHeight: 1 }}>
      <img src="/favicon.svg" alt="" width={size} height={size} />
      Orbit
    </Box>
  );
}
