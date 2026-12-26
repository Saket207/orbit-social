import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Box, Button, Card, CircularProgress, Typography } from '@mui/material';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useNewPost } from '../context/ComposeContext.jsx';
import { useFeed } from '../hooks/useFeed.js';
import { ribbon, riseIn } from '../styles.js';
import FeedList from '../components/FeedList.jsx';
import FollowButton from '../components/FollowButton.jsx';
import Postmark from '../components/Postmark.jsx';
import ProfileDialog from '../components/ProfileDialog.jsx';
import Stamp from '../components/Stamp.jsx';
import Tilt from '../components/Tilt.jsx';

export default function ProfilePage() {
  const username = useParams().username.toLowerCase();
  return <Profile key={username} username={username} />;
}

function Profile({ username }) {
  const { user } = useAuth();
  const isMe = user?.username === username;
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const feed = useFeed({ author: username }, user?.id);
  useNewPost(feed.addPost);

  useEffect(() => {
    document.title = `${username} on Orbit`;
    let active = true;
    api
      .getProfile(username)
      .then((data) => active && setProfile(data.profile))
      .catch((err) => active && setError(err.message));
    return () => {
      active = false;
    };
  }, [username]);

  if (error) return <Card elevation={0} sx={{ p: 4, textAlign: 'center' }}><Typography>{error}</Typography></Card>;
  if (!profile) return <CircularProgress sx={{ display: 'block', mx: 'auto', my: 6 }} />;

  const joined = new Date(profile.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const totals = [
    [profile.posts, profile.posts === 1 ? 'post' : 'posts'],
    [profile.likes, profile.likes === 1 ? 'like' : 'likes'],
    [profile.followers, profile.followers === 1 ? 'follower' : 'followers'],
    [profile.following, 'following'],
  ];

  function handleSaved(saved) {
    setEditing(false);
    setProfile((old) => ({ ...old, ...saved }));
    feed.posts.forEach((post) => feed.updatePost(post._id, { stamp: saved.stamp, city: saved.city }));
  }

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5 }}>
      <Card elevation={0} sx={{ position: 'relative', overflow: 'hidden', p: { xs: 2.25, sm: 3 }, pt: '34px !important', ...riseIn }}>
        <Box sx={{ position: 'absolute', insetInline: 0, top: 0, height: 16, background: ribbon() }} />
        <Box sx={{ display: 'flex', gap: 2.5 }}>
          <Tilt max={26} sx={{ width: 'fit-content', height: 'fit-content', flexShrink: 0 }}><Stamp username={username} art={profile.stamp} size={104} /></Tilt>
          <Box sx={{ minWidth: 0, flexGrow: 1 }}>
            <Typography variant="h2" component="h1" sx={{ overflowWrap: 'anywhere' }}>{username}</Typography>
            <Typography color="text.secondary">{profile.city ? `${profile.city}, joined ${joined}` : `Joined ${joined}`}</Typography>
            {/* Below the text, so a long name or city never runs into it. The left side overlaps the stamp. */}
            <Postmark city={profile.city} date={profile.createdAt} sx={{ position: 'relative', display: 'block', ml: '-32px', mt: 0.5, width: 124, opacity: 0.7 }} />
          </Box>
        </Box>
        {profile.bio && <Typography sx={{ mt: 2.5, fontSize: 17, overflowWrap: 'anywhere' }}>{profile.bio}</Typography>}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 2.5, rowGap: 1.5, mt: 2.5 }}>
          {totals.map(([number, label]) => (
            <Typography key={label} color="text.secondary">
              <Box component="strong" sx={{ color: 'text.primary', fontSize: 19 }}>{number}</Box> {label}
            </Typography>
          ))}
          <Box sx={{ ml: 'auto' }}>
            {isMe ? (
              <Button variant="outlined" onClick={() => setEditing(true)}>Edit profile</Button>
            ) : (
              <FollowButton
                size="medium"
                person={profile}
                onChange={({ followers }) => setProfile((old) => ({ ...old, followers }))}
              />
            )}
          </Box>
        </Box>
      </Card>

      <FeedList
        feed={feed}
        canCreate={isMe}
        emptyText={isMe ? "You haven't posted anything yet." : `${username} hasn't posted anything yet.`}
      />
      {editing && <ProfileDialog onClose={() => setEditing(false)} onSaved={handleSaved} />}
    </Box>
  );
}
