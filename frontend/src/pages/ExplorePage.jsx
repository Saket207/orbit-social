import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Box, Typography } from '@mui/material';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useFeed } from '../hooks/useFeed.js';
import Discover from '../components/Discover.jsx';
import FeedList from '../components/FeedList.jsx';
import PersonRow from '../components/PersonRow.jsx';
import SearchBox from '../components/SearchBox.jsx';

export default function ExplorePage() {
  const [search] = useSearchParams();
  const q = search.get('q') ?? '';
  const tag = search.get('tag') ?? '';

  useEffect(() => {
    document.title = tag ? `#${tag} on Orbit` : 'Explore Orbit';
  }, [tag]);

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 3 }}>
      <Typography variant="h1">{tag ? `#${tag}` : 'Explore'}</Typography>
      <SearchBox initial={tag ? `#${tag}` : q} />
      {q || tag ? <Results key={`${q}#${tag}`} q={q} tag={tag} /> : <Browse />}
    </Box>
  );
}

// Before a search: hashtags, people, and the posts with the most comments.
function Browse() {
  const { user } = useAuth();
  const feed = useFeed({ sort: 'comments' }, user?.id);

  return (
    <>
      <Discover search={false} />
      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1.5 }}>
        <Typography component="h2" variant="h3">People are talking about</Typography>
        <FeedList feed={feed} canCreate emptyText="No posts yet." />
      </Box>
    </>
  );
}

function Results({ q, tag }) {
  const { user } = useAuth();
  const feed = useFeed(tag ? { tag } : { q }, user?.id);
  const [people, setPeople] = useState([]);

  useEffect(() => {
    if (!q) return undefined;
    let active = true;
    api.getUsers(q).then((data) => active && setPeople(data.users)).catch(() => {});
    return () => {
      active = false;
    };
  }, [q]);

  return (
    <>
      {people.length > 0 && (
        <Box>
          <Typography component="h2" variant="h3">People</Typography>
          {people.map((person) => <PersonRow key={person._id} person={person} />)}
        </Box>
      )}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1.5 }}>
        <Typography component="h2" variant="h3">Posts</Typography>
        <FeedList feed={feed} emptyText={tag ? `No posts with #${tag} yet.` : `No posts match "${q}".`} />
      </Box>
    </>
  );
}
