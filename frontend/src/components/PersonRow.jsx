import { Link } from 'react-router-dom';
import { Box, Typography } from '@mui/material';
import FollowButton from './FollowButton.jsx';
import Stamp from './Stamp.jsx';

export default function PersonRow({ person }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, py: 1 }}>
      <Box
        component={Link}
        to={`/u/${person.username}`}
        sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0, flexGrow: 1, color: 'inherit', textDecoration: 'none', '&:hover strong': { textDecoration: 'underline' } }}
      >
        <Stamp username={person.username} art={person.stamp} size={36} />
        <Box sx={{ minWidth: 0 }}>
          <Typography noWrap component="strong" sx={{ display: 'block', fontWeight: 700, lineHeight: 1.2 }}>{person.username}</Typography>
          <Typography noWrap variant="body2" color="text.secondary">{person.bio || person.city || 'New here'}</Typography>
        </Box>
      </Box>
      <FollowButton person={person} />
    </Box>
  );
}
