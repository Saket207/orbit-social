import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, IconButton, InputBase } from '@mui/material';
import SearchIcon from '@mui/icons-material/SearchRounded';

export default function SearchBox({ initial = '', autoFocus }) {
  const [text, setText] = useState(initial);
  const navigate = useNavigate();
  useEffect(() => setText(initial), [initial]);

  function search(event) {
    event.preventDefault();
    const q = text.trim();
    // A search for "#chai" opens that hashtag.
    if (/^#\S+$/.test(q)) navigate(`/explore?tag=${encodeURIComponent(q.slice(1))}`);
    else navigate(q ? `/explore?q=${encodeURIComponent(q)}` : '/explore');
  }

  return (
    <Box
      component="form"
      role="search"
      onSubmit={search}
      sx={{ display: 'flex', pl: 2, pr: 0.5, borderRadius: 999, bgcolor: 'background.paper', border: 2, borderColor: 'transparent', '&:focus-within': { borderColor: 'primary.main' } }}
    >
      <InputBase
        fullWidth
        autoFocus={autoFocus}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Search posts and people"
        inputProps={{ 'aria-label': 'Search posts and people', maxLength: 60 }}
        sx={{ minHeight: 44 }}
      />
      <IconButton type="submit" aria-label="Search" color="primary"><SearchIcon /></IconButton>
    </Box>
  );
}
