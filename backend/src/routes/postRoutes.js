import { Router } from 'express';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';
import {
  getFeed,
  getTags,
  getPost,
  editPost,
  savePost,
  unsavePost,
  deleteComment,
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
router.get('/tags', getTags);
router.get('/:id', optionalAuth, getPost);
router.get('/:id/image', getImage);
router.get('/:id/likes', getLikes);
router.get('/:id/comments', getComments);

// Only logged-in users can write
router.post('/', requireAuth, uploadImage, createPost);
router.patch('/:id', requireAuth, editPost);
router.delete('/:id', requireAuth, deletePost);
router.post('/:id/like', requireAuth, likePost);
router.delete('/:id/like', requireAuth, unlikePost);
router.post('/:id/save', requireAuth, savePost);
router.delete('/:id/save', requireAuth, unsavePost);
router.post('/:id/comments', requireAuth, addComment);
router.delete('/:id/comments/:commentId', requireAuth, deleteComment);

export default router;
