import { useRef, useState } from 'react';
import {
  AvatarGroup, Box, Button, Card, Collapse, IconButton, Link, ListItemIcon, Menu, MenuItem, Typography,
} from '@mui/material';
import CommentIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import MoreIcon from '@mui/icons-material/MoreHorizRounded';
import DeleteIcon from '@mui/icons-material/DeleteOutlineRounded';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { timeAgo } from '../utils/time.js';
import CommentSection from './CommentSection.jsx';
import DeletePostDialog from './DeletePostDialog.jsx';
import LikeButton from './LikeButton.jsx';
import LikersDialog from './LikersDialog.jsx';
import PostImage from './PostImage.jsx';
import UserAvatar from './UserAvatar.jsx';

export default function PostCard({ post, onUpdate, onRemove }) {
  const { user, requireLogin } = useAuth();
  const toast = useToast();
  const [showComments, setShowComments] = useState(false);
  const [dialog, setDialog] = useState(null); // 'likers' | 'delete' | null
  const [menuAnchor, setMenuAnchor] = useState(null);
  const likeBusy = useRef(false);

  // Optimistic update: the heart and count change at once, and the request
  // follows. If it fails, the old values are put back.
  async function toggleLike() {
    if (!requireLogin() || likeBusy.current) return;
    likeBusy.current = true;
    const { likedByMe, likesCount, recentLikers } = post;
    const liked = !likedByMe;
    const others = recentLikers.filter((name) => name !== user.username);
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

  return (
    <Card component="article" aria-label={`Post by ${post.username}`}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2, pt: 2 }}>
        <UserAvatar username={post.username} />
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography noWrap sx={{ fontWeight: 600, lineHeight: 1.3 }}>{post.username}</Typography>
          <Typography
            component="time"
            variant="body2"
            color="text.secondary"
            dateTime={post.createdAt}
            title={new Date(post.createdAt).toLocaleString()}
          >
            {timeAgo(post.createdAt)}
          </Typography>
        </Box>
        {user?.id === post.author && (
          <>
            <IconButton aria-label="Post options" onClick={(e) => setMenuAnchor(e.currentTarget)}>
              <MoreIcon />
            </IconButton>
            <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)}>
              <MenuItem
                onClick={() => {
                  setMenuAnchor(null);
                  setDialog('delete');
                }}
              >
                <ListItemIcon><DeleteIcon fontSize="small" /></ListItemIcon>
                Delete post
              </MenuItem>
            </Menu>
          </>
        )}
      </Box>

      {post.text && (
        <Typography sx={{ px: 2, pt: 1.5, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', lineHeight: 1.55 }}>
          {post.text}
        </Typography>
      )}
      {post.hasImage && <PostImage post={post} onDoubleTap={likeFromPhoto} />}

      <Box sx={{ display: 'flex', gap: 1, px: 1, py: 1 }}>
        <LikeButton liked={post.likedByMe} count={post.likesCount} onClick={toggleLike} />
        <Button
          onClick={() => setShowComments((shown) => !shown)}
          aria-expanded={showComments}
          aria-label={`Comments, ${post.commentsCount} so far`}
          startIcon={<CommentIcon />}
          sx={{ color: 'text.secondary', px: 1.5 }}
        >
          {post.commentsCount}
        </Button>
      </Box>

      {post.likesCount > 0 && (
        <Link
          component="button"
          color="text.secondary"
          underline="hover"
          onClick={() => setDialog('likers')}
          sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 2, pb: 2, fontSize: 15, textAlign: 'left' }}
        >
          <AvatarGroup spacing={8} aria-hidden>
            {[...post.recentLikers].reverse().map((name) => (
              <UserAvatar key={name} username={name} size={24} />
            ))}
          </AvatarGroup>
          <span>Liked by <LikedBy names={post.recentLikers} total={post.likesCount} me={user?.username} /></span>
        </Link>
      )}

      <Collapse in={showComments} unmountOnExit>
        <CommentSection
          postId={post._id}
          onCountChange={(commentsCount) => onUpdate({ commentsCount })}
        />
      </Collapse>

      {dialog === 'likers' && <LikersDialog postId={post._id} onClose={() => setDialog(null)} />}
      {dialog === 'delete' && (
        <DeletePostDialog postId={post._id} onClose={() => setDialog(null)} onDeleted={onRemove} />
      )}
    </Card>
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
