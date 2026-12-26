import { Box, ButtonBase } from '@mui/material';
import { focusRing, motion } from '../styles.js';

// A row of choices. The bar under the chosen one slides across.
export default function FeedTabs({ tabs, value, onChange }) {
  const index = tabs.findIndex((tab) => tab.id === value);
  return (
    <Box role="group" aria-label="Show" sx={{ position: 'relative', display: 'grid', gridTemplateColumns: `repeat(${tabs.length}, 1fr)`, borderBottom: 2, borderColor: 'divider' }}>
      {tabs.map((tab, i) => (
        <ButtonBase
          key={tab.id}
          aria-pressed={i === index}
          onClick={() => onChange(tab.id)}
          sx={{ height: 46, fontSize: { xs: 15, sm: 17 }, fontWeight: 700, color: i === index ? 'text.primary' : 'text.secondary', '&:hover': { color: 'text.primary' }, ...focusRing }}
        >
          {tab.label}
        </ButtonBase>
      ))}
      <Box
        aria-hidden
        style={{ transform: `translateX(${index * 100}%)`, width: `${100 / tabs.length}%` }}
        sx={{ position: 'absolute', bottom: -3, left: 0, height: 5, bgcolor: 'secondary.main', borderRadius: 3, ...motion({ transition: 'transform .35s cubic-bezier(.3,1.2,.4,1)' }) }}
      />
    </Box>
  );
}
