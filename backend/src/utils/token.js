import jwt from 'jsonwebtoken';

export const createToken = (user) =>
  jwt.sign({ id: user._id.toString(), username: user.username }, process.env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: '7d',
  });

export const verifyToken = (token) =>
  jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
