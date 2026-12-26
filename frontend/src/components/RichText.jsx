import { Link as RouterLink } from 'react-router-dom';
import { Link } from '@mui/material';

const PARTS = /(https?:\/\/[^\s<>"]+[^\s<>".,!?)]|(?<![\p{L}\p{N}_&/])[#@][\p{L}\p{M}\p{N}_.]*[\p{L}\p{M}\p{N}_])/gu;

// Turns #hashtags, @usernames and web addresses in a post into links.
// Everything else stays plain text, so nobody can put HTML in a post.
export default function RichText({ text }) {
  return text.split(PARTS).map((part, i) => {
    if (i % 2 === 0) return part;
    if (part.startsWith('http')) {
      return <Link key={i} href={part} target="_blank" rel="noopener noreferrer nofollow">{part}</Link>;
    }
    const name = part.slice(1);
    const to = part[0] === '#' ? `/explore?tag=${encodeURIComponent(name.toLowerCase())}` : `/u/${encodeURIComponent(name.toLowerCase())}`;
    return <Link key={i} component={RouterLink} to={to} sx={{ fontWeight: 600 }}>{part}</Link>;
  });
}
