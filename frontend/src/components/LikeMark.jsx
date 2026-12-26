import { Box } from '@mui/material';
import { keyframes } from '@mui/material/styles';
import { ink, postal } from '../theme.js';
import { motion } from '../styles.js';

const press = keyframes`
  0% { transform: translate(-30%, -230%) rotate(-32deg); opacity: 0 }
  25% { opacity: 1 }
  42%, 55% { transform: translate(-6%, -58%) rotate(0deg); opacity: 1 }
  100% { transform: translate(20%, -210%) rotate(24deg); opacity: 0 }`;
const inkIn = keyframes`
  0%, 40% { opacity: 0; transform: rotate(-14deg) scale(1.25) }
  46% { opacity: 1; transform: rotate(-14deg) scale(.96) }
  100% { opacity: .88; transform: rotate(-14deg) scale(1) }`;

// The red "LIKED" ink mark on a post I like. With `animate`, a rubber stamp comes down and prints it.
export default function LikeMark({ animate, sx }) {
  return (
    <Box aria-hidden sx={{ position: 'absolute', width: 52, height: 52, pointerEvents: 'none', zIndex: 2, ...sx }}>
      <Box
        component="svg"
        viewBox="0 0 64 64"
        sx={{
          width: '100%',
          color: 'secondary.main',
          opacity: 0.88,
          transform: 'rotate(-14deg)',
          ...(animate && motion({ animation: `${inkIn} .8s ease-out` })),
        }}
      >
        <g fill="none" stroke="currentColor">
          <circle cx="32" cy="32" r="29" strokeWidth="3" />
          <circle cx="32" cy="32" r="24" strokeWidth="1.2" />
        </g>
        <path d="M32 30c-3.5-7-13-5-12 1.5.6 4 6 6.5 12 11 6-4.5 11.4-7 12-11C45 25 35.5 23 32 30z" fill="currentColor" transform="translate(6.4 1) scale(.8)" />
        <text x="32" y="50" textAnchor="middle" fontSize="13" letterSpacing="1" fontFamily={postal} fontWeight="600" fill="currentColor">LIKED</text>
      </Box>

      {animate && (
        <Box
          component="svg"
          viewBox="0 0 70 80"
          sx={{ position: 'absolute', inset: 0, width: 64, opacity: 0, filter: 'drop-shadow(0 12px 8px #0a0f3055)', ...motion({ animation: `${press} .8s cubic-bezier(.5,0,.3,1)` }) }}
        >
          <circle cx="35" cy="15" r="14" fill={ink.red} />
          <circle cx="30" cy="10" r="4" fill="#fff" opacity=".5" />
          <path d="M29 26h12l5 28H24z" fill="#a32315" />
          <rect x="8" y="52" width="54" height="16" rx="5" fill={ink.navy} />
          <rect x="11" y="67" width="48" height="6" fill={ink.red} />
        </Box>
      )}
    </Box>
  );
}
