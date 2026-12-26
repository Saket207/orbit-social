import { useId } from 'react';
import { Box } from '@mui/material';
import { display, ink } from '../theme.js';

export const STAMPS = [
  { id: 'planet', label: 'Planet' },
  { id: 'rocket', label: 'Rocket' },
  { id: 'sun', label: 'Sun' },
  { id: 'peaks', label: 'Mountains' },
  { id: 'satellite', label: 'Satellite' },
  { id: 'comet', label: 'Comet' },
];

// [background, first, second, third]
const COLORWAYS = [
  [ink.blue, ink.marigold, ink.red, ink.paper],
  [ink.red, ink.paper, ink.marigold, ink.navy],
  [ink.marigold, ink.red, ink.navy, ink.paper],
  [ink.navy, ink.pink, ink.orange, ink.paper],
  ['#1f7f78', ink.marigold, ink.orange, ink.paper],
  [ink.pink, ink.navy, ink.red, ink.paper],
];

const ART = {
  planet: ([, a, b, c]) => (
    <>
      <circle cx="31" cy="38" r="15" fill={a} />
      <path d="M17 33q14 5 28-1l1 5q-15 6-30 1z" fill={b} />
      <path d="M18 45q13 4 26-1l-4 5q-9 3-18 0z" fill={b} />
      <path d="M17 41C4 47 5 52 17 49S50 36 54 30 53 24 45 27" fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  rocket: ([, a, b, c]) => (
    <g transform="rotate(24 30 38)">
      <path d="M24 53h12l-6 14z" fill={a} />
      <path d="M22 40l-7 13 8-2zM38 40l7 13-8-2z" fill={b} />
      <path d="M30 13c9 9 10 24 7 40H23c-3-16-2-31 7-40z" fill={c} />
      <circle cx="30" cy="33" r="4.5" fill={b} />
    </g>
  ),
  sun: ([, a, b, c]) => (
    <>
      {[-72, -48, -24, 0, 24, 48, 72].map((angle) => (
        <path key={angle} d="M28 25l2-14 2 14z" fill={c} transform={`rotate(${angle} 30 46)`} />
      ))}
      <path d="M12 46a18 18 0 0 1 36 0z" fill={a} />
      <path d="M12 49h36v4H12zM17 56h26v3H17zM22 62h16v2H22z" fill={b} />
    </>
  ),
  peaks: ([, a, b, c]) => (
    <>
      <circle cx="42" cy="25" r="8" fill={a} />
      <path d="M4 64l20-34 20 34z" fill={b} />
      <path d="M24 30l7 12-4-1-3 4-3-4-4 1z" fill={c} />
      <path d="M28 64l14-22 14 22z" fill={c} opacity=".85" />
    </>
  ),
  satellite: ([, a, b, c]) => (
    <g transform="rotate(-28 30 38)">
      <path d="M4 32h16v13H4zM40 32h16v13H40z" fill={a} />
      <path d="M11 32h2v13h-2zM47 32h2v13h-2z" fill={b} />
      <path d="M20 37h20v3H20z" fill={c} />
      <rect x="24" y="28" width="12" height="20" rx="3" fill={c} />
      <path d="M22 22a8 8 0 0 0 16 0z" fill={b} />
    </g>
  ),
  comet: ([, a, b, c]) => (
    <>
      <path d="M50 14L30 40l8 7z" fill={b} />
      <path d="M36 12L22 42l7 4zM56 28L30 48l6 6z" fill={a} />
      <path d="M22 34l3.5 8.5 9 .7-7 6 2.2 8.8-7.7-4.8-7.7 4.8 2.2-8.8-7-6 9-.7z" fill={c} />
    </>
  ),
};

const hash = (name) => [...name].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 9973, 7);

// Holes along the edge, like a real stamp. r is the size of one hole.
const perforated = (r) => ({
  mask: `radial-gradient(${r}px, #0000 97%, #000) round ${-1.5 * r}px ${-1.5 * r}px / ${3 * r}px ${3 * r}px,
    linear-gradient(#000 0 0) no-repeat 50% / calc(100% - ${3 * r}px) calc(100% - ${3 * r}px)`,
});

// Each person's picture is a postage stamp. The username picks the colours, and the
// drawing too unless the person has chosen one.
export default function Stamp({ username, art, size = 42, sx }) {
  const clip = useId();
  const number = hash(username ?? 'guest');
  const colors = COLORWAYS[number % COLORWAYS.length];
  const Art = ART[art] ?? Object.values(ART)[Math.floor(number / 7) % STAMPS.length];
  const hole = Math.max(1.2, size / 30);

  return (
    <Box
      aria-hidden
      sx={{ width: size, flexShrink: 0, filter: 'drop-shadow(0 1px 1.5px #0a0f3059)', lineHeight: 0, ...sx }}
    >
      <Box sx={{ bgcolor: '#fffdf8', p: `${hole * 2.4}px`, ...perforated(hole) }}>
        <svg viewBox="0 0 60 72" width="100%">
          <clipPath id={clip}><path d="M0 0h60v72H0z" /></clipPath>
          <g clipPath={`url(#${clip})`}>
            <path d="M0 0h60v72H0z" fill={colors[0]} />
            {Art(colors)}
            <text x="5" y="17" fontSize="17" fontFamily={display} fill={colors[3]}>
              {(username?.[0] ?? '').toUpperCase()}
            </text>
          </g>
        </svg>
      </Box>
    </Box>
  );
}
