import { useState } from 'react';
import { Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

// Opens a ready-made account with posts, likes, comments and follows. No form to fill in.
export default function DemoButton(props) {
  const { startDemo } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  async function open() {
    setBusy(true);
    const slow = setTimeout(() => toast('Waking up the server. This can take about a minute.', 'info'), 4000);
    try {
      await startDemo();
      toast('You are in the demo account. Try anything you like.');
      navigate('/');
    } catch (err) {
      toast(err.message, 'error');
      setBusy(false);
    } finally {
      clearTimeout(slow);
    }
  }

  return <Button {...props} onClick={open} loading={busy}>Try the demo</Button>;
}
