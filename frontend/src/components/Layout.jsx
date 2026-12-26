import { useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Badge, Box, Button, ButtonBase, useMediaQuery } from '@mui/material';
import HomeIcon from '@mui/icons-material/HomeRounded';
import SearchIcon from '@mui/icons-material/SearchRounded';
import EditIcon from '@mui/icons-material/EditRounded';
import BellIcon from '@mui/icons-material/NotificationsRounded';
import SavedIcon from '@mui/icons-material/BookmarkRounded';
import PersonIcon from '@mui/icons-material/PersonRounded';
import { useAuth } from '../context/AuthContext.jsx';
import { ComposeProvider, useCompose } from '../context/ComposeContext.jsx';
import { ink } from '../theme.js';
import { focusRing, ribbon } from '../styles.js';
import AccountMenu from './AccountMenu.jsx';
import Discover from './Discover.jsx';
import Logo from './Logo.jsx';
import ThemeToggle from './ThemeToggle.jsx';

// Wide screens: menu on the left, page in the middle, people and tags on the right.
// Phones: a bar at the top and another at the bottom.
export default function Layout() {
  const { pathname } = useLocation();
  const showDiscover = useMediaQuery('(min-width: 1180px)') && pathname !== '/explore';

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <ComposeProvider>
      <Box sx={{ height: 12, background: ribbon() }} />
      <Box
        sx={{
          // Cards turning in 3D reach past the edge. Without this, phones would make the page wider.
          overflowX: 'clip',
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '196px minmax(0, 620px)', lg: 'auto' },
          ...(showDiscover && { gridTemplateColumns: '196px minmax(0, 620px) 270px' }),
          justifyContent: 'center',
          alignItems: 'start',
          columnGap: 4,
          px: { xs: 1.5, sm: 3 },
          pb: { xs: 14, md: 8 },
        }}
      >
        <TopBar />
        <SideMenu />
        <Box component="main" sx={{ minWidth: 0, width: '100%', maxWidth: 620, mx: 'auto', pt: { xs: 0.5, md: 3 } }}>
          <Outlet />
        </Box>
        {showDiscover && (
          <Box component="aside" aria-label="Discover" sx={{ position: 'sticky', top: 0, pt: 3 }}><Discover /></Box>
        )}
      </Box>
      <Dock />
    </ComposeProvider>
  );
}

function useMenu() {
  const { user, unread } = useAuth();
  const { pathname } = useLocation();
  const items = [
    { label: 'Feed', to: '/', Icon: HomeIcon },
    { label: 'Explore', to: '/explore', Icon: SearchIcon },
    { label: 'Activity', to: '/activity', Icon: BellIcon, count: unread },
    { label: 'Saved', to: '/saved', Icon: SavedIcon },
    { label: 'Profile', to: user ? `/u/${user.username}` : '/login', Icon: PersonIcon },
  ];
  return items.map((item) => ({ ...item, active: pathname === item.to }));
}

function TopBar() {
  const { user } = useAuth();
  return (
    <Box component="header" sx={{ display: { xs: 'flex', md: 'none' }, alignItems: 'center', height: 60, maxWidth: 620, width: '100%', mx: 'auto' }}>
      <Box component={Link} to="/" sx={{ color: 'inherit', textDecoration: 'none', mr: 'auto' }}><Logo /></Box>
      <ThemeToggle />
      {user ? <AccountMenu /> : <Button component={Link} to="/login">Log in</Button>}
    </Box>
  );
}

function SideMenu() {
  const { user } = useAuth();
  const { openCompose } = useCompose();
  return (
    <Box
      sx={{
        display: { xs: 'none', md: 'flex' },
        flexDirection: 'column',
        position: 'sticky',
        top: 0,
        height: '100dvh',
        maxHeight: 760,
        pt: 3,
        pb: 3,
      }}
    >
      <Box component={Link} to="/" sx={{ color: 'inherit', textDecoration: 'none', mb: 3, ml: 1 }}><Logo size={42} /></Box>
      <Box component="nav" aria-label="Main" sx={{ display: 'grid', gap: 0.5 }}>
        {useMenu().map(({ label, to, Icon, active, count }) => (
          <ButtonBase
            key={label}
            component={Link}
            to={to}
            aria-current={active ? 'page' : undefined}
            sx={{
              justifyContent: 'flex-start',
              gap: 1.5,
              height: 46,
              px: 1.5,
              borderRadius: 999,
              fontSize: 17,
              fontWeight: 700,
              color: active ? 'primary.contrastText' : 'text.primary',
              bgcolor: active ? 'primary.main' : 'transparent',
              '&:hover': { bgcolor: active ? 'primary.main' : 'rail' },
              ...focusRing,
            }}
          >
            <Badge badgeContent={count} color="secondary"><Icon /></Badge>
            {label}
          </ButtonBase>
        ))}
      </Box>
      <Button variant="contained" color="secondary" size="large" startIcon={<EditIcon />} onClick={openCompose} sx={{ mt: 2 }}>
        Create post
      </Button>
      <Box sx={{ mt: 'auto', display: 'flex', alignItems: 'center', gap: 0.5 }}>
        {user ? <AccountMenu showName /> : <Button component={Link} to="/login">Log in</Button>}
        <ThemeToggle sx={{ ml: 'auto' }} />
      </Box>
    </Box>
  );
}

function Dock() {
  const { openCompose } = useCompose();
  const menu = useMenu().filter((item) => item.label !== 'Saved');
  const link = ({ label, to, Icon, active, count }) => (
    <ButtonBase
      key={label}
      component={Link}
      to={to}
      aria-current={active ? 'page' : undefined}
      sx={{
        flex: 1,
        flexDirection: 'column',
        gap: 0.25,
        fontSize: 12,
        fontWeight: 700,
        color: active ? ink.marigold : ink.paper,
        '&:focus-visible': { outline: `2px solid ${ink.marigold}`, outlineOffset: -4 },
      }}
    >
      <Badge badgeContent={count} color="secondary"><Icon /></Badge>
      {label}
    </ButtonBase>
  );

  return (
    <Box
      component="nav"
      aria-label="Main"
      sx={{
        display: { xs: 'flex', md: 'none' },
        position: 'fixed',
        zIndex: 'appBar',
        insetInline: 0,
        bottom: 0,
        height: 'calc(66px + env(safe-area-inset-bottom))',
        pb: 'env(safe-area-inset-bottom)',
        bgcolor: ink.navy,
        boxShadow: '0 -1px 0 #fffaf033',
      }}
    >
      {menu.slice(0, 2).map(link)}
      {/* Raised in the middle, like the active icon in TaskPlanet's bar. */}
      <ButtonBase
        aria-label="Create post"
        onClick={openCompose}
        sx={{
          width: 62,
          height: 62,
          mt: '-20px',
          flexShrink: 0,
          borderRadius: '50%',
          color: ink.paper,
          bgcolor: ink.red,
          border: `4px solid ${ink.paper}`,
          '&:active': { transform: 'scale(.94)' },
          '&:focus-visible': { outline: `3px solid ${ink.marigold}` },
        }}
      >
        <EditIcon />
      </ButtonBase>
      {menu.slice(2).map(link)}
    </Box>
  );
}
