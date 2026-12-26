import { findDemoUser, seedDemo } from '../demo/seed.js';
import User from '../models/User.js';
import { createToken } from '../utils/token.js';
import { HttpError } from '../utils/HttpError.js';

const sendSession = (res, status, user) =>
  res.status(status).json({
    token: createToken(user),
    user: { id: user._id, username: user.username, email: user.email },
  });

// Only accept strings. An object such as {"$ne": null} could otherwise change the query.
function readStrings(body, fields) {
  return fields.map((field) => {
    const value = body?.[field];
    if (typeof value !== 'string' || !value.trim()) {
      throw new HttpError(400, `${field[0].toUpperCase()}${field.slice(1)} is required`);
    }
    return value;
  });
}

export async function signup(req, res) {
  const [username, email, password] = readStrings(req.body, ['username', 'email', 'password']);
  // bcrypt ignores everything after 72 bytes, so longer passwords are refused.
  if (password.length < 8 || Buffer.byteLength(password) > 72) {
    throw new HttpError(400, 'Password must be 8 to 72 characters');
  }
  // Duplicates are caught by the unique indexes and turned into a 409 by the error handler.
  const passwordHash = await User.hashPassword(password);
  const user = await User.create({ username, email, passwordHash });
  sendSession(res, 201, user);
}

export async function login(req, res) {
  const [email, password] = readStrings(req.body, ['email', 'password']);
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
  // Same message for both cases, so nobody can find out which emails have accounts.
  if (!user || !(await user.checkPassword(password))) {
    throw new HttpError(401, 'Email or password is incorrect');
  }
  sendSession(res, 200, user);
}

// Opens the shared demo account without a password, with its sample content put back in order.
export async function demoLogin(req, res) {
  await seedDemo();
  sendSession(res, 200, await findDemoUser());
}
