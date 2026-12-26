import { Router } from 'express';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import {
  listUsers,
  getMe,
  updateMe,
  getActivity,
  getProfile,
  follow,
  unfollow,
} from '../controllers/userController.js';

const router = Router();

router.get('/', optionalAuth, listUsers);

// Usernames have at least 3 letters, so nobody can be called "me".
router.get('/me', requireAuth, getMe);
router.patch('/me', requireAuth, updateMe);
router.get('/me/activity', requireAuth, getActivity);

router.get('/:username', optionalAuth, getProfile);
router.post('/:username/follow', requireAuth, follow);
router.delete('/:username/follow', requireAuth, unfollow);

export default router;
