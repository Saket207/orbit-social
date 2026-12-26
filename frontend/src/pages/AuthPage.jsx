import { useState } from 'react';
import { Link as RouterLink, Navigate } from 'react-router-dom';
import { Alert, Box, Button, Card, IconButton, InputAdornment, Link, TextField, Typography } from '@mui/material';
import ShowIcon from '@mui/icons-material/VisibilityRounded';
import HideIcon from '@mui/icons-material/VisibilityOffRounded';
import { useAuth } from '../context/AuthContext.jsx';
import Logo from '../components/Logo.jsx';

// One page for both forms, because signup is login plus a username.
export default function AuthPage({ mode }) {
  const isSignup = mode === 'signup';
  const { user, login, signup } = useAuth();
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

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

  return (
    <Box
      sx={{
        minHeight: '100dvh',
        display: 'grid',
        placeItems: 'center',
        p: 2,
        // The blue block with a white curve comes from TaskPlanet's store screens.
        background: 'radial-gradient(130% 60% at 50% 100%, #f3f5fb 99.7%, transparent 100%), linear-gradient(100deg, #3f51d9, #4f86e0)',
      }}
    >
      <Card component="main" sx={{ width: '100%', maxWidth: 420, p: { xs: 3, sm: 4 } }}>
        <Logo />
        <Typography variant="h1" sx={{ mt: 3 }}>{isSignup ? 'Create your account' : 'Welcome back'}</Typography>
        <Typography color="text.secondary" sx={{ mt: 0.5, mb: 3 }}>
          {isSignup ? 'Post, like and comment in under a minute.' : 'Log in to post, like and comment.'}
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
      </Card>
    </Box>
  );
}
