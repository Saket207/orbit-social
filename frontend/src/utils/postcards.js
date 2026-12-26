import { ink } from '../theme.js';
import { airmailStripes, sunsetRings } from '../styles.js';

// The designs a postcard can have. The server keeps the same list of ids.
// `scheme` picks light or dark text, whatever the theme of the page is.
export const DESIGNS = [
  { id: 'paper', label: 'Plain', scheme: 'light', swatch: ink.paper, sx: { bgcolor: ink.paper } },
  {
    id: 'airmail',
    label: 'Airmail',
    scheme: 'light',
    swatch: airmailStripes,
    // The stripes show only in the 10px border, because the paper colour covers the middle.
    sx: {
      border: '10px solid transparent',
      background: `linear-gradient(#f7fbff, #f7fbff) padding-box, ${airmailStripes} border-box, #f7fbff`,
    },
  },
  {
    id: 'sunset',
    label: 'Sunset',
    scheme: 'light',
    swatch: `${sunsetRings('50% 100%', 0.17)}, #ffe3b0`,
    sx: { background: `${sunsetRings('100% 100%', 0.62)} no-repeat, #ffe3b0` },
    messagePadding: 96,
  },
  {
    id: 'space',
    label: 'Space',
    scheme: 'dark',
    swatch: `radial-gradient(circle at 65% 40%, ${ink.marigold} 22%, transparent 23%), ${ink.navy}`,
    sx: {
      background: `
        radial-gradient(circle at 12% 9%, #ffffffb3 1px, transparent 1.6px) 0 0 / 211px 173px,
        radial-gradient(circle at 70% 50%, #f59ab099 1.4px, transparent 2px) 40px 0 / 307px 139px,
        radial-gradient(circle at 40% 92%, #f7b52c99 1px, transparent 1.6px) 0 30px / 263px 227px,
        ${ink.navy}`,
    },
  },
  {
    id: 'mint',
    label: 'Diner',
    scheme: 'light',
    swatch: `conic-gradient(${ink.navy} 25%, ${ink.mint} 0 50%, ${ink.navy} 0 75%, ${ink.mint} 0) 0 0 / 14px 14px`,
    sx: {
      background: `conic-gradient(${ink.navy} 25%, ${ink.paper} 0 50%, ${ink.navy} 0 75%, ${ink.paper} 0)
        0 100% / 20px 20px repeat-x, #cdebdc`,
    },
    messagePadding: 36,
  },
];

export const getDesign = (id) => DESIGNS.find((design) => design.id === id) ?? DESIGNS[0];

// Ready-made pictures for people who have no photo to post.
export const PRINTS = [
  { id: 'rocket', label: 'Rocket at night' },
  { id: 'earth', label: 'Earth' },
  { id: 'cat', label: 'Cat' },
  { id: 'coffee', label: 'Cup of coffee' },
  { id: 'photographer', label: 'Photographer' },
  { id: 'deep-space', label: 'Deep space' },
];

// Filled in by the "Autofill" button when writing a postcard.
export const EXAMPLES = [
  { text: 'Best chai in the city, and a window seat. #coffee', design: 'sunset', print: 'coffee' },
  { text: 'Looked up tonight and forgot what I was worried about. #space', design: 'space', print: 'earth' },
  { text: 'Found an old film camera at the market. Any tips for a beginner? #photography', design: 'airmail', print: 'photographer' },
];
export const printUrl = (id, small) => `/prints/${small ? 'small/' : ''}${id}.jpg`;
