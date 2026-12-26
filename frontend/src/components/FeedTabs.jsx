import { Box, Chip } from '@mui/material';

const TABS = [
  { view: 'all', label: 'All posts' },
  { view: 'liked', label: 'Most liked' },
  { view: 'discussed', label: 'Most commented' },
];

export default function FeedTabs({ view, onChange }) {
  return (
    <Box sx={{ display: 'flex', gap: 1, overflowX: 'auto', scrollbarWidth: 'none', p: 0.5, m: -0.5 }}>
      {TABS.map((tab) => {
        const active = tab.view === view;
        return (
          <Chip
            key={tab.view}
            label={tab.label}
            aria-pressed={active}
            onClick={() => onChange(tab.view)}
            color={active ? 'primary' : 'default'}
            sx={{ height: 38, px: 0.5, fontSize: 15, fontWeight: 600, ...(!active && { bgcolor: '#fff' }) }}
          />
        );
      })}
    </Box>
  );
}
