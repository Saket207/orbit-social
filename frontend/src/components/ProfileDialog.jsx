import { useState } from 'react';
import { Box, Button, ButtonBase, Dialog, DialogActions, DialogContent, DialogTitle, TextField, Typography } from '@mui/material';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { focusRing } from '../styles.js';
import Stamp, { STAMPS } from './Stamp.jsx';

export default function ProfileDialog({ onClose, onSaved }) {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ bio: user.bio ?? '', city: user.city ?? '', stamp: user.stamp ?? '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const change = (name) => (e) => setForm({ ...form, [name]: e.target.value });

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    try {
      const { user: saved } = await api.updateMe(form);
      updateUser(saved);
      onSaved(saved);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <Dialog open onClose={busy ? undefined : onClose} fullWidth maxWidth="xs" aria-labelledby="profile-title">
      <Box component="form" onSubmit={save}>
        <DialogTitle id="profile-title">Edit profile</DialogTitle>
        <DialogContent sx={{ display: 'grid', gap: 2.5, pt: '8px !important' }}>
          <Box role="group" aria-label="Your stamp">
            <Typography sx={{ fontWeight: 700, mb: 1 }}>Your stamp</Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 1 }}>
              {STAMPS.map(({ id, label }) => (
                <ButtonBase
                  key={id}
                  aria-label={label}
                  aria-pressed={form.stamp === id}
                  onClick={() => setForm({ ...form, stamp: id })}
                  sx={{ p: 0.5, borderRadius: 1, border: 3, borderColor: form.stamp === id ? 'primary.main' : 'transparent', ...focusRing }}
                >
                  <Stamp username={user.username} art={id} size={42} />
                </ButtonBase>
              ))}
            </Box>
          </Box>
          <TextField label="City" value={form.city} onChange={change('city')} helperText="Printed on the postmark of your posts" slotProps={{ htmlInput: { maxLength: 30 } }} />
          <TextField label="Bio" multiline minRows={2} value={form.bio} onChange={change('bio')} helperText={`${form.bio.length}/160`} slotProps={{ htmlInput: { maxLength: 160 } }} />
          {error && <Typography role="alert" color="error">{error}</Typography>}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose} disabled={busy}>Cancel</Button>
          <Button type="submit" variant="contained" loading={busy}>Save</Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
