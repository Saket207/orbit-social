import { createTheme } from '@mui/material/styles';

// Printing-ink colours from old airmail and space-age stamps.
export const ink = {
  navy: '#1a2456',
  blue: '#2746c7',
  red: '#d8321f',
  orange: '#f0702c',
  marigold: '#f7b52c',
  pink: '#f59ab0',
  mint: '#8fd0b4',
  sky: '#c5daec',
  paper: '#fffaf0',
};

const day = {
  primary: { main: ink.blue, dark: '#1c3499', contrastText: ink.paper },
  secondary: { main: ink.red },
  error: { main: '#c42a18' },
  background: { default: ink.sky, paper: ink.paper },
  text: { primary: ink.navy, secondary: '#4f5a86' },
  divider: '#1a24562e',
  rail: '#b2cce3', // raised areas on the page background
};

const night = {
  primary: { main: ink.marigold, dark: '#ffc957', contrastText: ink.navy },
  secondary: { main: '#ff7d66' },
  error: { main: '#ff8a76' },
  background: { default: '#0f1537', paper: '#1c2553' },
  text: { primary: '#fbf1dc', secondary: '#b6bde0' },
  divider: '#fbf1dc2e',
  rail: '#182049',
};

export const display = '"Shrikhand", Georgia, serif';
export const postal = '"Barlow Condensed", "Arial Narrow", sans-serif';

export default createTheme({
  // Adds data-light or data-dark to <html>. A postcard sets its own, because paper stays paper at night.
  cssVariables: { colorSchemeSelector: 'data' },
  colorSchemes: { light: { palette: day }, dark: { palette: night } },
  shape: { borderRadius: 6 },
  typography: {
    fontFamily: '"Familjen Grotesk Variable", system-ui, sans-serif',
    button: { textTransform: 'none', fontWeight: 700, fontSize: 16 },
    h1: { fontFamily: display, fontWeight: 400, fontSize: '2.6rem', lineHeight: 1.02 },
    h2: { fontFamily: display, fontWeight: 400, fontSize: '1.9rem', lineHeight: 1.1 },
    h3: { fontWeight: 700, fontSize: '1.05rem' },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: 999, minHeight: 44, paddingInline: 20 } },
    },
    MuiButtonBase: { styleOverrides: { root: { fontFamily: 'inherit' } } },
    MuiAlert: { styleOverrides: { filled: { fontWeight: 600, '&.MuiAlert-colorSuccess, &.MuiAlert-colorInfo': { backgroundColor: ink.navy, color: ink.paper } } } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiMenu: { styleOverrides: { paper: { borderRadius: 10 } } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 10 } } },
    MuiDialogTitle: { styleOverrides: { root: { fontFamily: display, fontWeight: 400, fontSize: '1.6rem' } } },
  },
});
