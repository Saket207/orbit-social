import { Avatar } from '@mui/material';
import PersonIcon from '@mui/icons-material/PersonRounded';

const COLORS = ['#3f51d9', '#c2552d', '#1f7a5c', '#8a3fb0', '#a8650c', '#1d6f98', '#b83268'];

// The first letter on a colour. The same username always gets the same colour.
// Visitors who are not logged in get a plain person icon.
export default function UserAvatar({ username, size = 42 }) {
  const sum = [...(username ?? '')].reduce((total, char) => total + char.charCodeAt(0), 0);
  return (
    <Avatar
      aria-hidden
      sx={{
        width: size,
        height: size,
        fontSize: size * 0.45,
        fontWeight: 600,
        bgcolor: username ? COLORS[sum % COLORS.length] : '#8b93b5',
      }}
    >
      {username ? username[0].toUpperCase() : <PersonIcon />}
    </Avatar>
  );
}
