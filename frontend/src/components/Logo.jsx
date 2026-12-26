import { Box } from '@mui/material';

export default function Logo({ size = 32 }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 700, fontSize: size * 0.7 }}>
      <img src="/favicon.svg" alt="" width={size} height={size} />
      Orbit
    </Box>
  );
}
