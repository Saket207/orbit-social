import { IconButton } from '@mui/material';
import { useColorScheme } from '@mui/material/styles';
import DarkIcon from '@mui/icons-material/DarkModeOutlined';
import LightIcon from '@mui/icons-material/LightModeOutlined';

// Starts with the device's setting. The choice is remembered by MUI in localStorage.
export default function ThemeToggle({ sx }) {
  const { mode, systemMode, setMode } = useColorScheme();
  const dark = (mode === 'system' ? systemMode : mode) === 'dark';
  return (
    <IconButton
      aria-label={dark ? 'Use light theme' : 'Use dark theme'}
      onClick={() => setMode(dark ? 'light' : 'dark')}
      sx={{ color: 'text.secondary', ...sx }}
    >
      {dark ? <LightIcon /> : <DarkIcon />}
    </IconButton>
  );
}
