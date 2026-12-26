import { createTheme } from '@mui/material/styles';

// Colours follow the TaskPlanet look: strong blue, orange accent, white cards.
export default createTheme({
  palette: {
    primary: { main: '#3f51d9', dark: '#2f3fb8', light: '#e9ecfd' },
    secondary: { main: '#e8973a' },
    info: { main: '#1b2140' },
    success: { main: '#1f7a5c' },
    error: { main: '#d6402f' },
    background: { default: '#f3f5fb', paper: '#ffffff' },
    text: { primary: '#1b2140', secondary: '#5d6481' },
    divider: '#e3e7f3',
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: '"Outfit Variable", system-ui, sans-serif',
    button: { textTransform: 'none', fontWeight: 600 },
    h1: { fontSize: '1.75rem', fontWeight: 700 },
    h2: { fontSize: '1.2rem', fontWeight: 700 },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: 999, minHeight: 40 } },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: { borderRadius: 16, boxShadow: '0 1px 2px #1b214014, 0 4px 14px #1b21400d' },
      },
    },
  },
});
