import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Box, Card, CardActionArea, Typography } from '@mui/material';
import PhotoIcon from '@mui/icons-material/AddPhotoAlternateRounded';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useFeed } from '../hooks/useFeed.js';
import CreatePostDialog from '../components/CreatePostDialog.jsx';
import FeedList from '../components/FeedList.jsx';
import FeedTabs from '../components/FeedTabs.jsx';
import NavBar from '../components/NavBar.jsx';
import TopBar from '../components/TopBar.jsx';
import UserAvatar from '../components/UserAvatar.jsx';

const VIEWS = ['all', 'liked', 'discussed', 'mine'];

export default function FeedPage() {
  const { user, requireLogin } = useAuth();
  const toast = useToast();
  const [creating, setCreating] = useState(false);

  // The open tab lives in the address (/?view=liked), so refresh and the back button work.
  const [params, setParams] = useSearchParams();
  const requested = VIEWS.includes(params.get('view')) ? params.get('view') : 'all';
  const view = requested === 'mine' && !user ? 'all' : requested;
  const feed = useFeed(view, user?.id);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  const show = (next) => {
    if (next === view) window.scrollTo({ top: 0, behavior: 'smooth' });
    else setParams(next === 'all' ? {} : { view: next });
  };
  const openCreate = () => requireLogin() && setCreating(true);

  function handleCreated(post) {
    setCreating(false);
    toast('Posted');
    // A new post belongs at the top of these two tabs. From the others, go to "All posts".
    if (view === 'all' || view === 'mine') {
      feed.addPost(post);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      show('all');
    }
  }

  return (
    <>
      <TopBar />
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 3,
          maxWidth: 900,
          mx: 'auto',
          px: { xs: 1.5, sm: 3 },
          pt: { xs: 2, md: 3 },
          pb: { xs: 14, md: 6 },
        }}
      >
        <NavBar
          view={view}
          onHome={() => show('all')}
          onCreate={openCreate}
          onMine={() => requireLogin() && show('mine')}
        />

        <Box component="main" sx={{ flex: 1, minWidth: 0, maxWidth: { xs: 620, md: 'none' }, mx: 'auto', display: 'grid', gap: 2 }}>
          {view === 'mine' ? (
            <Typography component="h1" variant="h2">My posts</Typography>
          ) : (
            <>
              <Card>
                <CardActionArea onClick={openCreate} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 2 }}>
                  <UserAvatar username={user?.username} />
                  <Typography color="text.secondary" sx={{ flexGrow: 1 }}>What's on your mind?</Typography>
                  <PhotoIcon color="secondary" />
                </CardActionArea>
              </Card>
              <FeedTabs view={view} onChange={show} />
            </>
          )}

          <FeedList
            feed={feed}
            onCreate={openCreate}
            emptyText={view === 'mine' ? "You haven't posted anything yet." : 'No posts yet. Write the first one.'}
          />
        </Box>
      </Box>

      <CreatePostDialog open={creating} onClose={() => setCreating(false)} onCreated={handleCreated} />
    </>
  );
}
