import { useId } from 'react';
import { Box } from '@mui/material';
import { postal } from '../theme.js';

// The round mark that a post office prints over a stamp, with the place and date of the post.
export default function Postmark({ city, date, sx }) {
  const arc = useId();
  const day = new Date(date);
  return (
    <Box
      component="svg"
      aria-hidden
      viewBox="0 0 132 64"
      sx={{ fill: 'currentColor', fontFamily: postal, fontWeight: 600, textAnchor: 'middle', pointerEvents: 'none', ...sx }}
    >
      <g fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="32" cy="32" r="30" />
        <circle cx="32" cy="32" r="18.5" strokeWidth="1" />
        {[16, 25, 34, 43].map((y) => (
          <path key={y} d={`M61 ${y}q9-7 18 0t18 0 18 0 16 0`} />
        ))}
        <path id={arc} d="M9.5 32a22.5 22.5 0 0 1 45 0" stroke="none" />
      </g>
      <text fontSize="9.5" letterSpacing=".8">
        <textPath href={`#${arc}`} startOffset="50%">{(city || 'Orbit').toUpperCase().slice(0, 13)}</textPath>
      </text>
      <text x="32" y="31" fontSize="11.5">
        {day.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }).toUpperCase()}
      </text>
      <text x="32" y="42" fontSize="10">{day.getFullYear()}</text>
      <text x="32" y="59" fontSize="7">★ ★ ★</text>
    </Box>
  );
}
