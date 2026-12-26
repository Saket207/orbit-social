import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Box, Button, Typography } from '@mui/material';
import { useAuth } from '../context/AuthContext.jsx';
import { useCompose, useNewPost } from '../context/ComposeContext.jsx';
import { useFeed } from '../hooks/useFeed.js';
import { ink } from '../theme.js';
import DemoButton from '../components/DemoButton.jsx';
import FeedList from '../components/FeedList.jsx';
import FeedTabs from '../components/FeedTabs.jsx';
import Poster from '../components/Poster.jsx';

const TABS = [
  { id: 'latest', label: 'Latest', params: { sort: 'latest' } },
  { id: 'liked', label: 'Most liked', params: { sort: 'likes' } },
  { id: 'discussed', label: 'Discussed', params: { sort: 'comments' } },
  { id: 'following', label: 'Following', params: { list: 'following' } },
];

export default function FeedPage() {
  const { user, requireLogin } = useAuth();
  // The open tab lives in the address (/?view=liked), so refresh and the back button work.
  const [search, setSearch] = useSearchParams();
  const asked = TABS.find((tab) => tab.id === search.get('view')) ?? TABS[0];
  const tab = asked.id === 'following' && !user ? TABS[0] : asked;
  const feed = useFeed(tab.params, user?.id);
  useNewPost(feed.addPost);

  useEffect(() => {
    document.title = 'Orbit Social';
  }, []);

  function show(id) {
    if (id === 'following' && !requireLogin()) return;
    setSearch(id === 'latest' ? {} : { view: id });
  }

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5 }}>
      <FeedPoster user={user} />
      <FeedTabs tabs={TABS} value={tab.id} onChange={show} />
      <FeedList
        feed={feed}
        canCreate={tab.id !== 'following'}
        emptyText={tab.id === 'following' ? 'Follow people to see their posts here.' : 'No posts yet.'}
      />
    </Box>
  );
}

const solid = { bgcolor: ink.navy, color: ink.paper, '&:hover': { bgcolor: '#0f1537' } };

function FeedPoster({ user }) {
  const { openCompose } = useCompose();
  return (
    <Poster
      rings={{ at: { xs: '84% 108%', sm: '80% 118%' }, size: { xs: '32px', sm: '50px' } }}
      sceneSx={{ top: { xs: '30%', sm: '-6%' }, bottom: { xs: '-14%', sm: '-6%' }, right: { xs: '-22%', sm: '-9%' }, width: { xs: '92%', sm: '64%' } }}
      sx={{ borderRadius: '6px', minHeight: { xs: 350, sm: 310 }, p: { xs: 2.5, sm: 3.5 } }}
    >
      <Box sx={{ position: 'relative', maxWidth: { xs: 290, sm: 280 }, pointerEvents: 'none', '& a, & button': { pointerEvents: 'auto' } }}>
        <Typography variant="h1">{user ? `What's new, ${user.username}?` : 'Send the internet a postcard'}</Typography>
        <Typography sx={{ mt: 1.25, mb: 2, fontSize: 17, lineHeight: 1.35, fontWeight: 600 }}>
          {user ? 'Pick a card, add a picture and send it to everyone.' : 'Write a postcard, add your stamp and see who writes back.'}
        </Typography>
        {user ? (
          <Button variant="contained" onClick={openCompose} sx={solid}>Write a postcard</Button>
        ) : (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.25 }}>
            <DemoButton variant="contained" sx={solid} />
            <Button component={Link} to="/signup" variant="outlined" sx={{ color: ink.navy, borderColor: ink.navy, bgcolor: ink.marigold }}>Sign up</Button>
          </Box>
        )}
      </Box>
    </Poster>
  );
}
