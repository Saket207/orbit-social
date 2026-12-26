import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AppBar, Box, Button, Divider, IconButton, ListItemIcon, Menu, MenuItem, Toolbar, Typography,
} from '@mui/material';
import LogoutIcon from '@mui/icons-material/LogoutRounded';
import { useAuth } from '../context/AuthContext.jsx';
import Logo from './Logo.jsx';
import UserAvatar from './UserAvatar.jsx';

export default function TopBar() {
  const { user, logout } = useAuth();
  const [anchor, setAnchor] = useState(null);

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{ bgcolor: 'background.paper', color: 'text.primary', borderBottom: 1, borderColor: 'divider' }}
    >
      <Toolbar sx={{ width: '100%', maxWidth: 900, mx: 'auto', gap: 1 }}>
        <Box component={Link} to="/" sx={{ color: 'inherit', textDecoration: 'none', flexGrow: 1 }}>
          <Logo />
        </Box>

        {user ? (
          <>
            <IconButton aria-label="Account menu" onClick={(e) => setAnchor(e.currentTarget)}>
              <UserAvatar username={user.username} size={36} />
            </IconButton>
            <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
              <Box sx={{ px: 2, py: 1 }}>
                <Typography sx={{ fontWeight: 600 }}>{user.username}</Typography>
                <Typography variant="body2" color="text.secondary">{user.email}</Typography>
              </Box>
              <Divider />
              <MenuItem
                onClick={() => {
                  setAnchor(null);
                  logout();
                }}
              >
                <ListItemIcon><LogoutIcon fontSize="small" /></ListItemIcon>
                Log out
              </MenuItem>
            </Menu>
          </>
        ) : (
          <>
            <Button component={Link} to="/login">Log in</Button>
            <Button component={Link} to="/signup" variant="contained">Sign up</Button>
          </>
        )}
      </Toolbar>
    </AppBar>
  );
}
