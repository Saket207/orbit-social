import { createContext, useCallback, useContext, useState } from 'react';
import { Alert, Snackbar } from '@mui/material';

const ToastContext = createContext(null);
export const useToast = () => useContext(ToastContext);

// Short messages at the bottom of the screen: toast('Post deleted') or toast(message, 'error').
export function ToastProvider({ children }) {
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  const show = useCallback(
    (message, severity = 'success') => setToast({ open: true, message, severity }),
    []
  );
  const close = (event, reason) => {
    if (reason !== 'clickaway') setToast((t) => ({ ...t, open: false }));
  };

  return (
    <ToastContext.Provider value={show}>
      {children}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={close}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        sx={{ bottom: { xs: 100, md: 24 } }}
      >
        <Alert onClose={close} severity={toast.severity} variant="filled">
          {toast.message}
        </Alert>
      </Snackbar>
    </ToastContext.Provider>
  );
}
