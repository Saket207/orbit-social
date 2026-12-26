import { Router } from 'express';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';
import {
  getFeed,
  createPost,
  deletePost,
  getImage,
  likePost,
  unlikePost,
  getLikes,
  getComments,
  addComment,
  checkPostId,
} from '../controllers/postController.js';

const router = Router();

router.param('id', checkPostId);

// Anyone can read
router.get('/', optionalAuth, getFeed);
router.get('/:id/image', getImage);
router.get('/:id/likes', getLikes);
router.get('/:id/comments', getComments);

// Only logged-in users can write
router.post('/', requireAuth, uploadImage, createPost);
router.delete('/:id', requireAuth, deletePost);
router.post('/:id/like', requireAuth, likePost);
router.delete('/:id/like', requireAuth, unlikePost);
router.post('/:id/comments', requireAuth, addComment);

export default router;
