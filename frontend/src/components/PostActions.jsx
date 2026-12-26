import { useState } from 'react';
import { Box, ButtonBase } from '@mui/material';
import { keyframes } from '@mui/material/styles';
import HeartIcon from '@mui/icons-material/FavoriteRounded';
import HeartOutlineIcon from '@mui/icons-material/FavoriteBorderRounded';
import CommentIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import SaveIcon from '@mui/icons-material/BookmarkBorderRounded';
import SavedIcon from '@mui/icons-material/BookmarkRounded';
import ShareIcon from '@mui/icons-material/IosShareRounded';
import { focusRing, motion } from '../styles.js';

const pop = keyframes`0% { transform: scale(.5) } 55% { transform: scale(1.35) } 100% { transform: scale(1) }`;
const rollUp = keyframes`from { transform: translateY(70%); opacity: 0 }`;
const rollDown = keyframes`from { transform: translateY(-70%); opacity: 0 }`;

function Action({ children, ...props }) {
  return (
    <ButtonBase
      {...props}
      sx={{
        gap: 0.75,
        minHeight: 42,
        minWidth: 42,
        px: 1.25,
        borderRadius: 999,
        fontSize: 15,
        fontWeight: 700,
        color: 'text.secondary',
        transition: 'background-color .15s',
        '&:hover': { bgcolor: '#7f8fd026' },
        ...focusRing,
        ...props.sx,
      }}
    >
      {children}
    </ButtonBase>
  );
}

// The row under a post. The Like count rolls up or down when it changes.
export default function PostActions({ post, commentsOpen, onLike, onComments, onSave, onShare, children }) {
  const { likedByMe: liked, likesCount, commentsCount, savedByMe: saved } = post;
  // Nothing should move when the page loads, only after a tap.
  const [touched, setTouched] = useState(false);
  const [previous, setPrevious] = useState(liked);
  if (previous !== liked) {
    setPrevious(liked);
    setTouched(true);
  }

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0, sm: 0.5 } }}>
      <Action onClick={onLike} aria-pressed={liked} aria-label={`Like, ${likesCount} so far`} sx={{ color: liked ? 'error.main' : 'text.secondary' }}>
        <Box key={liked} component="span" sx={{ display: 'grid', ...(touched && liked && motion({ animation: `${pop} .35s ease-out` })) }}>
          {liked ? <HeartIcon /> : <HeartOutlineIcon />}
        </Box>
        <Box
          key={likesCount}
          component="span"
          sx={{ fontVariantNumeric: 'tabular-nums', ...(touched && motion({ animation: `${liked ? rollUp : rollDown} .22s ease-out` })) }}
        >
          {likesCount}
        </Box>
      </Action>
      <Action
        onClick={onComments}
        aria-expanded={commentsOpen}
        aria-label={`Comments, ${commentsCount} so far`}
        sx={{ color: commentsOpen ? 'primary.main' : 'text.secondary' }}
      >
        <CommentIcon />
        <span>{commentsCount}</span>
      </Action>
      <Box sx={{ flexGrow: 1 }} />
      <Action onClick={onShare} aria-label="Share"><ShareIcon /></Action>
      <Action onClick={onSave} aria-pressed={saved} aria-label="Save" sx={{ color: saved ? 'primary.main' : 'text.secondary' }}>
        {saved ? <SavedIcon /> : <SaveIcon />}
      </Action>
      {children}
    </Box>
  );
}
