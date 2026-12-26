import { useState } from 'react';
import { Link as RouterLink, Navigate } from 'react-router-dom';
import { Alert, Box, Button, IconButton, InputAdornment, Link, TextField, Typography, useMediaQuery } from '@mui/material';
import ShowIcon from '@mui/icons-material/VisibilityRounded';
import HideIcon from '@mui/icons-material/VisibilityOffRounded';
import { useAuth } from '../context/AuthContext.jsx';
import { riseIn } from '../styles.js';
import DemoButton from '../components/DemoButton.jsx';
import Logo from '../components/Logo.jsx';
import Poster from '../components/Poster.jsx';
import ThemeToggle from '../components/ThemeToggle.jsx';

// Details nobody has to think up, for anyone who only wants to see how signing up works.
function sampleDetails() {
  const username = `guest_${crypto.getRandomValues(new Uint32Array(1))[0].toString(36)}`;
  return { username, email: `${username}@example.com`, password: crypto.randomUUID().slice(0, 13) };
}

// One page for both forms, because signup is login plus a username.
export default function AuthPage({ mode }) {
  const isSignup = mode === 'signup';
  const { user, login, signup } = useAuth();
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const wide = useMediaQuery((theme) => theme.breakpoints.up('md'));

  // Also sends people to the feed as soon as the login succeeds.
  if (user) return <Navigate to="/" replace />;

  const field = (name) => ({
    name,
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
    required: true,
    fullWidth: true,
  });

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      await (isSignup ? signup(form) : login({ email: form.email, password: form.password }));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  // The form on the left. On wide screens, a poster with the 3D planet fills the right.
  return (
    <Box sx={{ minHeight: '100dvh', display: 'grid', gridTemplateColumns: { md: '1fr 1fr' }, bgcolor: 'background.paper' }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', p: { xs: 2.5, sm: 4 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box component={RouterLink} to="/" sx={{ color: 'inherit', textDecoration: 'none' }}><Logo /></Box>
          <ThemeToggle />
        </Box>

        <Box component="main" sx={{ width: '100%', maxWidth: 400, m: 'auto', py: 4, ...riseIn }}>
          <Typography variant="h1" sx={{ fontSize: { xs: 32, sm: 40 } }}>{isSignup ? 'Create your account' : 'Welcome back'}</Typography>
          <Typography color="text.secondary" sx={{ mt: 1, mb: 4 }}>
            {isSignup ? 'You get your own stamp, made from your username.' : 'Log in to post, like and comment.'}
          </Typography>

          <DemoButton variant="contained" color="secondary" size="large" fullWidth />
          <Typography color="text.secondary" sx={{ mt: 1, mb: 3, textAlign: 'center' }}>
            No form to fill in. It opens an account that already has posts.
          </Typography>

          <Box component="form" onSubmit={submit} sx={{ display: 'grid', gap: 2 }}>
            {error && <Alert severity="error">{error}</Alert>}
            {isSignup && (
              <TextField
                {...field('username')}
                label="Username"
                autoComplete="username"
                helperText="3 to 20 letters, numbers, dots or underscores"
                slotProps={{ htmlInput: { minLength: 3, maxLength: 20, autoCapitalize: 'none' } }}
              />
            )}
            <TextField {...field('email')} label="Email" type="email" autoComplete="email" />
            <TextField
              {...field('password')}
              label="Password"
              type={showPassword ? 'text' : 'password'}
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              helperText={isSignup ? 'At least 8 characters' : undefined}
              slotProps={{
                htmlInput: isSignup ? { minLength: 8, maxLength: 72 } : {},
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        edge="end"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        onClick={() => setShowPassword((shown) => !shown)}
                      >
                        {showPassword ? <HideIcon /> : <ShowIcon />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
            <Button type="submit" variant="contained" size="large" loading={busy}>
              {isSignup ? 'Sign up' : 'Log in'}
            </Button>
            {isSignup && <Button onClick={() => setForm(sampleDetails())}>Autofill sample details</Button>}
          </Box>

          <Typography sx={{ mt: 3, textAlign: 'center' }}>
            {isSignup ? 'Already have an account? ' : 'New here? '}
            <Link component={RouterLink} to={isSignup ? '/login' : '/signup'} sx={{ fontWeight: 600 }}>
              {isSignup ? 'Log in' : 'Create an account'}
            </Link>
          </Typography>
          <Typography sx={{ mt: 1, textAlign: 'center' }}>
            <Link component={RouterLink} to="/" color="text.secondary">Just look around</Link>
          </Typography>
        </Box>
      </Box>

      {wide && (
        <Poster rings={{ at: '50% 92%', size: '52px' }} sceneSx={{ inset: '18% -6% 0' }} sx={{ position: 'sticky', top: 0, height: '100dvh' }}>
          <Typography aria-hidden variant="h1" sx={{ position: 'relative', p: 5, fontSize: { md: 46, lg: 60 }, pointerEvents: 'none' }}>
            Wish you were here?
          </Typography>
        </Poster>
      )}
    </Box>
  );
}
