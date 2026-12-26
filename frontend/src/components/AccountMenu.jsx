import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, ButtonBase, Divider, ListItemIcon, Menu, MenuItem, Typography } from '@mui/material';
import LogoutIcon from '@mui/icons-material/LogoutRounded';
import PersonIcon from '@mui/icons-material/PersonRounded';
import SavedIcon from '@mui/icons-material/BookmarkRounded';
import { useAuth } from '../context/AuthContext.jsx';
import { focusRing } from '../styles.js';
import Stamp from './Stamp.jsx';

export default function AccountMenu({ showName }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [anchor, setAnchor] = useState(null);
  const choose = (action) => () => {
    setAnchor(null);
    action();
  };

  return (
    <>
      <ButtonBase
        aria-label="Account menu"
        onClick={(e) => setAnchor(e.currentTarget)}
        sx={{ gap: 1, p: 0.75, minWidth: 0, borderRadius: 1, fontWeight: 700, fontSize: 15, ...focusRing }}
      >
        <Stamp username={user.username} art={user.stamp} size={34} />
        {showName && <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 104 }}>{user.username}</Box>}
      </ButtonBase>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
        <Box sx={{ px: 2, py: 1 }}>
          <Typography sx={{ fontWeight: 700 }}>{user.username}</Typography>
          <Typography variant="body2" color="text.secondary">{user.email}</Typography>
        </Box>
        <Divider sx={{ my: 0.5 }} />
        <MenuItem onClick={choose(() => navigate(`/u/${user.username}`))}>
          <ListItemIcon><PersonIcon fontSize="small" /></ListItemIcon>My profile
        </MenuItem>
        <MenuItem onClick={choose(() => navigate('/saved'))}>
          <ListItemIcon><SavedIcon fontSize="small" /></ListItemIcon>Saved posts
        </MenuItem>
        <MenuItem onClick={choose(logout)}>
          <ListItemIcon><LogoutIcon fontSize="small" /></ListItemIcon>Log out
        </MenuItem>
      </Menu>
    </>
  );
}
