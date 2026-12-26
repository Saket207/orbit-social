import { Navigate, Route, Routes } from 'react-router-dom';
import FeedPage from './pages/FeedPage.jsx';
import AuthPage from './pages/AuthPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<FeedPage />} />
      <Route path="/login" element={<AuthPage key="login" mode="login" />} />
      <Route path="/signup" element={<AuthPage key="signup" mode="signup" />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
