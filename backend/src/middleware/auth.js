import { verifyToken } from '../utils/token.js';
import { HttpError } from '../utils/HttpError.js';

function readUser(req) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) return null;
  try {
    const { id, username } = verifyToken(token);
    return { id, username };
  } catch {
    return null; // expired or tampered with
  }
}

// For routes that anyone can use, but that show more when logged in (the feed).
export function optionalAuth(req, res, next) {
  req.user = readUser(req);
  next();
}

// For routes that need an account.
export function requireAuth(req, res, next) {
  req.user = readUser(req);
  if (!req.user) throw new HttpError(401, 'Please log in to continue');
  next();
}
