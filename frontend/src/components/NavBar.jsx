import { Box, ButtonBase } from '@mui/material';
import HomeIcon from '@mui/icons-material/HomeRounded';
import AddIcon from '@mui/icons-material/AddRounded';
import PersonIcon from '@mui/icons-material/PersonRounded';

// Phone: a blue bar at the bottom, with the active icon raised in a circle like TaskPlanet.
// Desktop: the same three items in a card beside the feed.
export default function NavBar({ view, onHome, onCreate, onMine }) {
  const items = [
    { label: 'Feed', Icon: HomeIcon, onClick: onHome, active: view !== 'mine' },
    { label: 'Create', Icon: AddIcon, onClick: onCreate },
    { label: 'My posts', Icon: PersonIcon, onClick: onMine, active: view === 'mine' },
  ];

  return (
    <Box
      component="nav"
      aria-label="Main"
      sx={{
        display: 'flex',
        bgcolor: 'primary.main',
        color: '#fff',
        position: { xs: 'fixed', md: 'sticky' },
        zIndex: 'appBar',
        bottom: { xs: 0, md: 'auto' },
        left: 0,
        right: 0,
        top: { md: 88 },
        flexDirection: { md: 'column' },
        width: { md: 200 },
        flexShrink: 0,
        p: { md: 1 },
        borderRadius: { md: '16px' },
        pb: { xs: 'env(safe-area-inset-bottom)', md: 1 },
      }}
    >
      {items.map(({ label, Icon, onClick, active }) => (
        <ButtonBase
          key={label}
          onClick={onClick}
          aria-current={active ? 'page' : undefined}
          sx={{
            flex: { xs: 1, md: 'none' },
            height: { xs: 60, md: 48 },
            flexDirection: { xs: 'column', md: 'row' },
            justifyContent: { xs: 'flex-end', md: 'flex-start' },
            gap: { xs: 0.25, md: 1.5 },
            pb: { xs: 0.75, md: 0 },
            px: { md: 1.5 },
            borderRadius: { md: '10px' },
            fontSize: { xs: 13, md: 16 },
            fontWeight: 600,
            fontFamily: 'inherit',
            bgcolor: { md: active ? 'primary.dark' : 'transparent' },
            '&:hover': { bgcolor: { md: 'primary.dark' } },
            '&:focus-visible': { outline: '2px solid #fff', outlineOffset: -4 },
          }}
        >
          <Box
            sx={{
              display: 'grid',
              placeItems: 'center',
              borderRadius: '50%',
              ...(active && {
                bgcolor: { xs: 'primary.main', md: 'transparent' },
                border: { xs: '4px solid #fff', md: 0 },
                p: { xs: 0.75, md: 0 },
              }),
            }}
          >
            <Icon />
          </Box>
          {label}
        </ButtonBase>
      ))}
    </Box>
  );
}
