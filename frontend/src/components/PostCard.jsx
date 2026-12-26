import { useRef, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Collapse, IconButton, Link, ListItemIcon, Menu, MenuItem, Typography } from '@mui/material';
import MoreIcon from '@mui/icons-material/MoreHorizRounded';
import EditIcon from '@mui/icons-material/EditRounded';
import DeleteIcon from '@mui/icons-material/DeleteOutlineRounded';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { swingIn } from '../styles.js';
import { getDesign } from '../utils/postcards.js';
import { timeAgo } from '../utils/time.js';
import CommentSection from './CommentSection.jsx';
import DeletePostDialog from './DeletePostDialog.jsx';
import LikeMark from './LikeMark.jsx';
import LikersDialog from './LikersDialog.jsx';
import PostActions from './PostActions.jsx';
import PostDialog from './PostDialog.jsx';
import PostImage from './PostImage.jsx';
import Postmark from './Postmark.jsx';
import RichText from './RichText.jsx';
import Stamp from './Stamp.jsx';
import Tilt from './Tilt.jsx';

// One post, drawn as a postcard: the writer's stamp and postmark in the corner,
// the picture and message, and a tear-off strip with the buttons.
export default function PostCard({ post, onUpdate, onRemove, startOpen = false }) {
  const { user, requireLogin } = useAuth();
  const toast = useToast();
  const [showComments, setShowComments] = useState(startOpen);
  const [dialog, setDialog] = useState(null); // 'likers' | 'edit' | 'delete' | null
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [justLiked, setJustLiked] = useState(false);
  const likeBusy = useRef(false);
  const design = getDesign(post.design);

  // Optimistic update: the heart and count change at once, and the request
  // follows. If it fails, the old values are put back.
  async function toggleLike() {
    if (!requireLogin() || likeBusy.current) return;
    likeBusy.current = true;
    const { likedByMe, likesCount, recentLikers } = post;
    const liked = !likedByMe;
    const others = recentLikers.filter((name) => name !== user.username);
    setJustLiked(liked);
    onUpdate({
      likedByMe: liked,
      likesCount: likesCount + (liked ? 1 : -1),
      recentLikers: liked ? [...others, user.username] : others,
    });
    try {
      onUpdate(await api.setLike(post._id, liked));
    } catch (err) {
      onUpdate({ likedByMe, likesCount, recentLikers });
      toast(err.message, 'error');
    } finally {
      likeBusy.current = false;
    }
  }

  // A double tap only ever likes, never unlikes. Returns true if a heart should be shown.
  function likeFromPhoto() {
    if (!requireLogin()) return false;
    if (!post.likedByMe) toggleLike();
    return true;
  }

  async function toggleSave() {
    if (!requireLogin()) return;
    const savedByMe = !post.savedByMe;
    onUpdate({ savedByMe });
    try {
      await api.setSaved(post._id, savedByMe);
      toast(savedByMe ? 'Saved' : 'Removed from saved posts');
    } catch (err) {
      onUpdate({ savedByMe: !savedByMe });
      toast(err.message, 'error');
    }
  }

  // Phones open their share sheet. Computers copy the link.
  async function share() {
    const url = `${window.location.origin}/post/${post._id}`;
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) {
        await navigator.share({ title: `${post.username} on Orbit`, url });
      } else {
        await navigator.clipboard.writeText(url);
        toast('Link copied');
      }
    } catch (err) {
      if (err.name !== 'AbortError') toast('Could not copy the link', 'error');
    }
  }

  const choose = (name) => () => {
    setMenuAnchor(null);
    setDialog(name);
  };

  return (
    <Box component="article" aria-label={`Post by ${post.username}`} sx={swingIn}>
      <Tilt
        disabled={showComments}
        // The card keeps its own light or dark colours, whatever the page uses.
        sx={{ borderRadius: '6px', boxShadow: '0 1px 2px #0a0f3040, 0 10px 24px -8px #0a0f3055' }}
      >
        <Box {...{ [`data-${design.scheme}`]: '' }} sx={{ ...design.sx, borderRadius: '6px', color: 'text.primary' }}>
          <Box sx={{ p: { xs: 1.75, sm: 2.25 }, pb: '14px !important', ...(design.messagePadding && !post.hasImage && { pb: `${design.messagePadding}px !important` }) }}>
            <Header post={post} />
            {post.likedByMe && <LikeMark key={String(justLiked)} animate={justLiked} sx={{ right: { xs: 54, sm: 62 }, top: { xs: 40, sm: 44 } }} />}
            {post.hasImage && <Box sx={{ mt: 1.75 }}><PostImage post={post} onDoubleTap={likeFromPhoto} /></Box>}
            {post.text && (
              <Typography
                sx={{
                  mt: 1.5,
                  whiteSpace: 'pre-wrap',
                  overflowWrap: 'anywhere',
                  // A short post with no photo is set larger, so it doesn't look empty.
                  ...(!post.hasImage && post.text.length < 110
                    ? { fontSize: { xs: 21, sm: 25 }, fontWeight: 600, lineHeight: 1.28, letterSpacing: '-0.01em' }
                    : { fontSize: 17, lineHeight: 1.5 }),
                }}
              >
                <RichText text={post.text} />
              </Typography>
            )}
          </Box>

          <Box
            sx={{
              borderTop: '2px dashed',
              borderColor: 'divider',
              px: { xs: 0.5, sm: 1 },
              py: 0.5,
              // Keeps the buttons easy to read on the patterned designs.
              bgcolor: 'background.paper',
              borderRadius: design.id === 'airmail' ? 0 : '0 0 6px 6px',
            }}
          >
            <PostActions
              post={post}
              commentsOpen={showComments}
              onLike={toggleLike}
              onComments={() => setShowComments((shown) => !shown)}
              onSave={toggleSave}
              onShare={share}
            >
              {user?.id === post.author && (
                <IconButton aria-label="Post options" onClick={(e) => setMenuAnchor(e.currentTarget)}><MoreIcon /></IconButton>
              )}
            </PostActions>

            {post.likesCount > 0 && (
              <Link
                component="button"
                color="text.secondary"
                underline="hover"
                onClick={() => setDialog('likers')}
                sx={{ display: 'block', px: 1.25, pb: 1, fontSize: 15, textAlign: 'left' }}
              >
                Liked by <LikedBy names={post.recentLikers} total={post.likesCount} me={user?.username} />
              </Link>
            )}

            <Collapse in={showComments} unmountOnExit>
              <CommentSection post={post} onCountChange={(commentsCount) => onUpdate({ commentsCount })} />
            </Collapse>
          </Box>
        </Box>
      </Tilt>

      <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)}>
        <MenuItem onClick={choose('edit')}><ListItemIcon><EditIcon fontSize="small" /></ListItemIcon>Edit post</MenuItem>
        <MenuItem onClick={choose('delete')}><ListItemIcon><DeleteIcon fontSize="small" /></ListItemIcon>Delete post</MenuItem>
      </Menu>
      {dialog === 'likers' && <LikersDialog postId={post._id} onClose={() => setDialog(null)} />}
      {dialog === 'delete' && <DeletePostDialog postId={post._id} onClose={() => setDialog(null)} onDeleted={onRemove} />}
      {dialog === 'edit' && (
        <PostDialog
          post={post}
          onClose={() => setDialog(null)}
          onDone={(edited) => {
            setDialog(null);
            onUpdate(edited);
            toast('Changes saved');
          }}
        />
      )}
    </Box>
  );
}

function Header({ post }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', minHeight: 74 }}>
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Link component={RouterLink} to={`/u/${post.username}`} color="inherit" underline="hover" sx={{ display: 'block', fontWeight: 700, fontSize: 18, lineHeight: 1.25, overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {post.username}
        </Link>
        <Typography variant="body2" color="text.secondary">
          <Link
            component={RouterLink}
            to={`/post/${post._id}`}
            color="inherit"
            underline="hover"
            title={new Date(post.createdAt).toLocaleString()}
          >
            <time dateTime={post.createdAt}>{timeAgo(post.createdAt)}</time>
          </Link>
          {post.city && `, ${post.city}`}
          {post.editedAt && ' (edited)'}
        </Typography>
      </Box>
      <Box sx={{ position: 'relative', flexShrink: 0 }}>
        <Stamp username={post.username} art={post.stamp} size={58} />
        <Postmark city={post.city} date={post.createdAt} sx={{ position: 'absolute', right: 26, top: 6, width: 118, opacity: 0.72 }} />
      </Box>
    </Box>
  );
}

// "you", "you and ravi", "ravi and 4 others"
function LikedBy({ names, total, me }) {
  const latest = [...names].reverse().sort((a, b) => (b === me) - (a === me));
  const label = (name) => <strong>{name === me ? 'you' : name}</strong>;
  if (total === 1) return label(latest[0]);
  if (total === 2 && latest.length === 2) return <>{label(latest[0])} and {label(latest[1])}</>;
  const others = total - 1;
  return <>{label(latest[0] ?? 'someone')} and {others} {others === 1 ? 'other' : 'others'}</>;
}
