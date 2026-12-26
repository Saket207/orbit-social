import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { signup, login } from '../controllers/authController.js';

const router = Router();

// Slows down password guessing.
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  skipSuccessfulRequests: true,
  message: { message: 'Too many attempts. Try again in a few minutes.' },
});

router.post('/signup', limiter, signup);
router.post('/login', limiter, login);

export default router;
