import { Button } from '@mui/material';
import { useAuth } from '../context/AuthContext.jsx';

// `person` needs an _id and a username. `onChange` gets { followers } from the server.
export default function FollowButton({ person, onChange, size = 'small' }) {
  const { user, following, toggleFollow } = useAuth();
  if (user?.id === person._id) return null;
  const on = following.includes(person._id);
  return (
    <Button
      size={size}
      variant={on ? 'outlined' : 'contained'}
      aria-pressed={on}
      aria-label={`${on ? 'Following' : 'Follow'} ${person.username}`}
      onClick={async () => {
        const result = await toggleFollow(person);
        if (result) onChange?.(result);
      }}
      sx={{ minHeight: 36, px: 2, flexShrink: 0 }}
    >
      {on ? 'Following' : 'Follow'}
    </Button>
  );
}
