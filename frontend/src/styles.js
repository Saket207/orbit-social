import { keyframes } from '@mui/material/styles';
import { ink } from './theme.js';

// Looks and movements shared by more than one component.

// Only for devices that have not asked for less motion.
export const motion = (styles) => ({ '@media (prefers-reduced-motion: no-preference)': styles });

// Four stripes of ink, used as the brand's ribbon.
export const ribbon = (direction = 'to bottom') =>
  `linear-gradient(${direction}, ${ink.red} 25%, ${ink.orange} 25% 50%, ${ink.marigold} 50% 75%, ${ink.pink} 75%)`;

// Red and blue slanted stripes, as on the edge of an airmail envelope.
export const airmailStripes = `repeating-linear-gradient(-45deg,
  ${ink.red} 0 14px, transparent 14px 26px, ${ink.blue} 26px 40px, transparent 40px 52px)`;

// Flat rings of colour, like a sunset on a 1970s poster.
export const sunsetRings = (at, scale = 1) => {
  const ring = (from, to, color) => `${color} ${from * scale}px ${to * scale}px`;
  return `radial-gradient(circle at ${at},
    ${ring(0, 70, ink.navy)}, ${ring(70, 104, ink.red)}, ${ring(104, 138, ink.orange)},
    ${ring(138, 172, ink.pink)}, transparent ${172 * scale + 0.5}px)`;
};

const swing = keyframes`
  from { opacity: 0; transform: perspective(1100px) translateY(70px) rotateX(-32deg) }`;
const rise = keyframes`from { opacity: 0; transform: translateY(16px) }`;

// A card swings up towards the reader. Browsers that support it tie this to scrolling.
export const swingIn = motion({
  transformOrigin: '50% 100%',
  animation: `${swing} .6s cubic-bezier(.2,.9,.25,1) backwards`,
  '@supports (animation-timeline: view())': {
    animation: `${swing} linear backwards`,
    animationTimeline: 'view()',
    animationRange: 'entry 0% entry min(100%, 170px)',
  },
});
export const riseIn = motion({ animation: `${rise} .45s cubic-bezier(.2,.8,.2,1) backwards` });

export const focusRing = {
  '&:focus-visible': { outline: '3px solid', outlineColor: 'primary.main', outlineOffset: 2 },
};
