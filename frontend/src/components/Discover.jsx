import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Box, Typography } from '@mui/material';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { focusRing, riseIn } from '../styles.js';
import PersonRow from './PersonRow.jsx';
import SearchBox from './SearchBox.jsx';

// Search, popular hashtags and people to follow. Sits beside the feed, and fills the Explore page.
export default function Discover({ search = true }) {
  const { user } = useAuth();
  const [tags, setTags] = useState([]);
  const [people, setPeople] = useState([]);

  // Extras: if they fail to load, they are left out and the page still works.
  useEffect(() => {
    let active = true;
    api.getTags().then((data) => active && setTags(data.tags)).catch(() => {});
    api.getUsers().then((data) => active && setPeople(data.users)).catch(() => {});
    return () => {
      active = false;
    };
  }, [user?.id]);

  return (
    <Box sx={{ display: 'grid', gap: 3 }}>
      {search && <SearchBox />}
      {tags.length > 0 && (
        <Box sx={riseIn}>
          <Typography component="h2" variant="h3" sx={{ mb: 1 }}>Popular hashtags</Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {tags.map(({ tag, count }) => (
              <Box
                key={tag}
                component={Link}
                to={`/explore?tag=${encodeURIComponent(tag)}`}
                sx={{ px: 1.5, py: 0.75, borderRadius: 999, bgcolor: 'rail', color: 'text.primary', fontWeight: 600, textDecoration: 'none', '&:hover': { bgcolor: 'background.paper' }, ...focusRing }}
              >
                #{tag} <Box component="span" sx={{ color: 'text.secondary' }}>{count}</Box>
              </Box>
            ))}
          </Box>
        </Box>
      )}
      {people.length > 0 && (
        <Box sx={riseIn}>
          <Typography component="h2" variant="h3">People to follow</Typography>
          {people.map((person) => <PersonRow key={person._id} person={person} />)}
        </Box>
      )}
    </Box>
  );
}
