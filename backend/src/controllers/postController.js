import mongoose from 'mongoose';
import Post, { DESIGNS } from '../models/Post.js';
import User from '../models/User.js';
import { HttpError } from '../utils/HttpError.js';
import { detectImageType } from '../utils/imageType.js';
import { escapeRegex, findTags } from '../utils/text.js';
import { buildCursorFilter, makeCursor, SORT_FIELDS } from '../utils/pagination.js';

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 30;

export function checkPostId(req, res, next, id) {
  if (!mongoose.isObjectIdOrHexString(id)) throw new HttpError(404, 'Post not found');
  next();
}

const toId = (id) => new mongoose.Types.ObjectId(id);

// Turns matching posts into what the app shows. The image bytes and the full lists
// stay in the database: a card only needs the counts and the names of the latest likers.
async function findPosts(stages, userId) {
  const me = userId && (await User.findById(userId).select('saved').lean());
  return Post.aggregate([
    ...stages,
    { $lookup: { from: 'users', localField: 'author', foreignField: '_id', as: 'person' } },
    {
      $project: {
        username: 1,
        author: 1,
        stamp: { $ifNull: [{ $first: '$person.stamp' }, ''] },
        city: { $ifNull: [{ $first: '$person.city' }, ''] },
        text: 1,
        design: { $ifNull: ['$design', 'paper'] },
        createdAt: 1,
        editedAt: 1,
        likesCount: 1,
        commentsCount: 1,
        hasImage: { $gt: ['$image.contentType', null] },
        likedByMe: userId ? { $in: [toId(userId), '$likes.user'] } : { $literal: false },
        savedByMe: { $in: ['$_id', { $literal: me?.saved ?? [] }] },
        recentLikers: { $slice: ['$likes.username', -2] },
      },
    },
  ]);
}

async function findOnePost(id, userId) {
  const [post] = await findPosts([{ $match: { _id: toId(id) } }], userId);
  if (!post) throw new HttpError(404, 'Post not found');
  return post;
}

// Builds the filter for the lists that are not "everything".
async function buildListFilter({ mine, list, author, tag, q }, userId) {
  const filter = {};
  if (mine === 'true' || list) {
    if (!userId) throw new HttpError(401, 'Please log in to see this');
    if (mine === 'true') filter.author = toId(userId);
    else {
      const me = await User.findById(userId).select('following saved').lean();
      if (list === 'saved') filter._id = { $in: me?.saved ?? [] };
      else filter.author = { $in: me?.following ?? [] };
    }
  }
  if (typeof author === 'string') filter.username = author.toLowerCase();
  if (typeof tag === 'string') filter.tags = tag.toLowerCase();
  if (typeof q === 'string' && q.trim()) {
    const match = new RegExp(escapeRegex(q.trim().slice(0, 60)), 'i');
    filter.$or = [{ text: match }, { username: match }];
  }
  return filter;
}

// GET /api/posts?sort=latest|likes|comments&cursor=...&limit=10
// Also: mine=true, list=following|saved, author=<username>, tag=<tag>, q=<words>
export async function getFeed(req, res) {
  const sort = Object.hasOwn(SORT_FIELDS, req.query.sort) ? req.query.sort : 'latest';
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || DEFAULT_LIMIT, 1), MAX_LIMIT);
  const field = SORT_FIELDS[sort];
  const filters = [
    await buildListFilter(req.query, req.user?.id),
    buildCursorFilter(sort, req.query.cursor),
  ];

  const posts = await findPosts(
    [
      { $match: { $and: filters } },
      { $sort: field === '_id' ? { _id: -1 } : { [field]: -1, _id: -1 } },
      // Ask for one extra post to learn whether there is another page.
      { $limit: limit + 1 },
    ],
    req.user?.id
  );

  const hasMore = posts.length > limit;
  const page = posts.slice(0, limit);
  res.json({ posts: page, nextCursor: hasMore ? makeCursor(sort, page.at(-1)) : null });
}

// GET /api/posts/tags  (the hashtags used most)
export async function getTags(req, res) {
  const tags = await Post.aggregate([
    { $unwind: '$tags' },
    { $group: { _id: '$tags', count: { $sum: 1 } } },
    { $sort: { count: -1, _id: 1 } },
    { $limit: 8 },
  ]);
  res.json({ tags: tags.map(({ _id, count }) => ({ tag: _id, count })) });
}

// GET /api/posts/:id
export async function getPost(req, res) {
  res.json({ post: await findOnePost(req.params.id, req.user?.id) });
}

function readText(body) {
  const text = typeof body?.text === 'string' ? body.text.trim() : '';
  if (text.length > 1000) throw new HttpError(400, 'Post must be 1000 characters or fewer');
  return text;
}

// POST /api/posts  (multipart form with text, image, or both)
export async function createPost(req, res) {
  const text = readText(req.body);
  if (!text && !req.file) throw new HttpError(400, 'Add some text or an image');

  let image;
  if (req.file) {
    const contentType = detectImageType(req.file.buffer);
    if (!contentType) throw new HttpError(400, 'Image must be a JPG, PNG, WebP or GIF');
    image = { data: req.file.buffer, contentType };
  }

  const { _id } = await Post.create({
    author: req.user.id,
    username: req.user.username,
    text,
    tags: findTags(text),
    design: DESIGNS.includes(req.body?.design) ? req.body.design : 'paper',
    image,
  });
  res.status(201).json({ post: await findOnePost(_id, req.user.id) });
}

// PATCH /api/posts/:id  (only the author, and only the text)
export async function editPost(req, res) {
  const text = readText(req.body);
  const post = await Post.findOne({ _id: req.params.id, author: req.user.id }).select('image.contentType');
  if (!post) throw new HttpError(404, 'Post not found');
  if (!text && !post.image?.contentType) throw new HttpError(400, 'A post needs some text or an image');

  await Post.updateOne({ _id: post._id }, { text, tags: findTags(text), editedAt: new Date() });
  res.json({ post: await findOnePost(post._id, req.user.id) });
}

// POST and DELETE /api/posts/:id/save
export async function savePost(req, res) {
  if (!(await Post.exists({ _id: req.params.id }))) throw new HttpError(404, 'Post not found');
  await User.updateOne({ _id: req.user.id }, { $addToSet: { saved: req.params.id } });
  res.json({ savedByMe: true });
}
export async function unsavePost(req, res) {
  await User.updateOne({ _id: req.user.id }, { $pull: { saved: req.params.id } });
  res.json({ savedByMe: false });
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
    { $push: { likes: { user: id, username, createdAt: new Date() } }, $inc: { likesCount: 1 } }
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
  // Each comment is shown with its writer's current stamp.
  const writers = await User.find({ _id: { $in: post.comments.map((c) => c.user) } }).select('stamp').lean();
  const stamps = new Map(writers.map((user) => [user._id.toString(), user.stamp]));
  res.json({
    comments: post.comments.map((c) => ({ ...c, stamp: stamps.get(c.user.toString()) ?? '' })),
  });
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

// DELETE /api/posts/:id/comments/:commentId
// Allowed for the person who wrote the comment and for the author of the post.
export async function deleteComment(req, res) {
  const { id, commentId } = req.params;
  if (!mongoose.isObjectIdOrHexString(commentId)) throw new HttpError(404, 'Comment not found');
  const mine = toId(req.user.id);
  const post = await Post.findOneAndUpdate(
    {
      _id: id,
      $or: [
        { comments: { $elemMatch: { _id: commentId, user: mine } } },
        { author: mine, 'comments._id': commentId },
      ],
    },
    { $pull: { comments: { _id: commentId } }, $inc: { commentsCount: -1 } },
    { returnDocument: 'after', projection: 'commentsCount' }
  );
  if (!post) throw new HttpError(404, 'Comment not found');
  res.json({ commentsCount: post.commentsCount });
}
