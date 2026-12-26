import mongoose from 'mongoose';
import Post from '../models/Post.js';
import { HttpError } from '../utils/HttpError.js';
import { detectImageType } from '../utils/imageType.js';
import { buildCursorFilter, makeCursor, SORT_FIELDS } from '../utils/pagination.js';

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 30;

export function checkPostId(req, res, next, id) {
  if (!mongoose.isObjectIdOrHexString(id)) throw new HttpError(404, 'Post not found');
  next();
}

// Shapes a post for the feed. The image bytes and the full lists stay in the
// database: the feed only needs the counts and the names of the latest likers.
function feedFields(userId) {
  return {
    username: 1,
    author: 1,
    text: 1,
    createdAt: 1,
    likesCount: 1,
    commentsCount: 1,
    hasImage: { $gt: ['$image.contentType', null] },
    likedByMe: userId ? { $in: [userId, '$likes.user'] } : { $literal: false },
    recentLikers: { $slice: ['$likes.username', -2] },
  };
}

// GET /api/posts?sort=latest|likes|comments&mine=true&cursor=...&limit=10
export async function getFeed(req, res) {
  const sort = Object.hasOwn(SORT_FIELDS, req.query.sort) ? req.query.sort : 'latest';
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || DEFAULT_LIMIT, 1), MAX_LIMIT);
  const userId = req.user ? new mongoose.Types.ObjectId(req.user.id) : null;

  const filter = buildCursorFilter(sort, req.query.cursor);
  if (req.query.mine === 'true') {
    if (!userId) throw new HttpError(401, 'Please log in to see your posts');
    filter.author = userId;
  }

  const field = SORT_FIELDS[sort];
  const posts = await Post.aggregate([
    { $match: filter },
    { $sort: field === '_id' ? { _id: -1 } : { [field]: -1, _id: -1 } },
    // Ask for one extra post to learn whether there is another page.
    { $limit: limit + 1 },
    { $project: feedFields(userId) },
  ]);

  const hasMore = posts.length > limit;
  const page = posts.slice(0, limit);
  res.json({ posts: page, nextCursor: hasMore ? makeCursor(sort, page.at(-1)) : null });
}

// POST /api/posts  (multipart form with text, image, or both)
export async function createPost(req, res) {
  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  if (!text && !req.file) throw new HttpError(400, 'Add some text or an image');
  if (text.length > 1000) throw new HttpError(400, 'Post must be 1000 characters or fewer');

  let image;
  if (req.file) {
    const contentType = detectImageType(req.file.buffer);
    if (!contentType) throw new HttpError(400, 'Image must be a JPG, PNG, WebP or GIF');
    image = { data: req.file.buffer, contentType };
  }

  const post = await Post.create({
    author: req.user.id,
    username: req.user.username,
    text,
    image,
  });

  res.status(201).json({
    post: {
      _id: post._id,
      author: post.author,
      username: post.username,
      text: post.text,
      createdAt: post.createdAt,
      likesCount: 0,
      commentsCount: 0,
      hasImage: Boolean(image),
      likedByMe: false,
      recentLikers: [],
    },
  });
}

// DELETE /api/posts/:id  (only the author)
export async function deletePost(req, res) {
  const { deletedCount } = await Post.deleteOne({ _id: req.params.id, author: req.user.id });
  if (!deletedCount) throw new HttpError(404, 'Post not found');
  res.status(204).end();
}

// GET /api/posts/:id/image
export async function getImage(req, res) {
  const post = await Post.findById(req.params.id).select('image').lean();
  if (!post?.image?.data) throw new HttpError(404, 'Image not found');
  // A post's image never changes, so browsers can keep it.
  res.set('Cache-Control', 'public, max-age=31536000, immutable');
  res.type(post.image.contentType).send(post.image.data.buffer);
}

// Sends the numbers the page needs after a like or unlike.
async function sendLikeState(req, res) {
  const post = await Post.findById(req.params.id).select('likesCount likes').lean();
  if (!post) throw new HttpError(404, 'Post not found');
  res.json({
    likesCount: post.likesCount,
    likedByMe: post.likes.some((like) => like.user.toString() === req.user.id),
    recentLikers: post.likes.slice(-2).map((like) => like.username),
  });
}

// POST /api/posts/:id/like
export async function likePost(req, res) {
  const { id, username } = req.user;
  // The check and the change happen in one database step, so a double tap
  // or two open tabs can never count the same person twice.
  await Post.updateOne(
    { _id: req.params.id, 'likes.user': { $ne: id } },
    { $push: { likes: { user: id, username } }, $inc: { likesCount: 1 } }
  );
  await sendLikeState(req, res);
}

// DELETE /api/posts/:id/like
export async function unlikePost(req, res) {
  const { id } = req.user;
  await Post.updateOne(
    { _id: req.params.id, 'likes.user': id },
    { $pull: { likes: { user: id } }, $inc: { likesCount: -1 } }
  );
  await sendLikeState(req, res);
}

// GET /api/posts/:id/likes
export async function getLikes(req, res) {
  const post = await Post.findById(req.params.id).select('likes.username').lean();
  if (!post) throw new HttpError(404, 'Post not found');
  res.json({ usernames: post.likes.map((like) => like.username).reverse() });
}

// GET /api/posts/:id/comments
export async function getComments(req, res) {
  const post = await Post.findById(req.params.id).select('comments').lean();
  if (!post) throw new HttpError(404, 'Post not found');
  res.json({ comments: post.comments });
}

// POST /api/posts/:id/comments
export async function addComment(req, res) {
  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  if (!text) throw new HttpError(400, 'Write a comment first');
  if (text.length > 500) throw new HttpError(400, 'Comment must be 500 characters or fewer');

  const comment = {
    _id: new mongoose.Types.ObjectId(),
    user: req.user.id,
    username: req.user.username,
    text,
    createdAt: new Date(),
  };
  const post = await Post.findByIdAndUpdate(
    req.params.id,
    { $push: { comments: comment }, $inc: { commentsCount: 1 } },
    { returnDocument: 'after', projection: 'commentsCount' }
  );
  if (!post) throw new HttpError(404, 'Post not found');
  res.status(201).json({ comment, commentsCount: post.commentsCount });
}
