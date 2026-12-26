import mongoose from 'mongoose';
import Post from '../models/Post.js';
import User from '../models/User.js';
import { HttpError } from '../utils/HttpError.js';
import { escapeRegex } from '../utils/text.js';

const CARD = 'username bio city stamp'; // what a small person card shows

// Likes and comments that other people left on my posts, newest first.
const activityStages = (userId) => {
  const me = new mongoose.Types.ObjectId(userId);
  const pick = (list, type, text) => ({
    $map: {
      input: `$${list}`,
      in: { type, user: '$$this.user', username: '$$this.username', text, at: '$$this.createdAt' },
    },
  });
  return [
    { $match: { author: me } },
    {
      $project: {
        postText: { $substrCP: ['$text', 0, 80] },
        event: { $concatArrays: [pick('likes', 'like', null), pick('comments', 'comment', '$$this.text')] },
      },
    },
    { $unwind: '$event' },
    { $match: { 'event.user': { $ne: me }, 'event.at': { $type: 'date' } } },
  ];
};

async function findUser(username, fields = '_id') {
  const user = await User.findOne({ username: username.toLowerCase() }).select(fields).lean();
  if (!user) throw new HttpError(404, 'No one here has that username');
  return user;
}

// GET /api/users?q=<name>   Without q: people you do not follow yet.
export async function listUsers(req, res) {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 30) : '';
  let filter = {};
  if (q) filter = { username: new RegExp(escapeRegex(q), 'i') };
  else if (req.user) {
    const me = await User.findById(req.user.id).select('following').lean();
    filter = { _id: { $nin: [req.user.id, ...(me?.following ?? [])] } };
  }
  const users = await User.find(filter).select(CARD).sort({ _id: -1 }).limit(q ? 12 : 4).lean();
  res.json({ users });
}

// GET /api/users/me  (loaded when the app opens)
export async function getMe(req, res) {
  const me = await User.findById(req.user.id).select(`${CARD} email following activitySeenAt`).lean();
  if (!me) throw new HttpError(401, 'Please log in again');
  const [unread] = await Post.aggregate([
    ...activityStages(req.user.id),
    { $match: { 'event.at': { $gt: me.activitySeenAt ?? new Date(0) } } },
    { $count: 'total' },
  ]);
  const { _id, activitySeenAt, following = [], ...rest } = me;
  res.json({ user: { id: _id, ...rest }, following, unread: unread?.total ?? 0 });
}

// PATCH /api/users/me
export async function updateMe(req, res) {
  const changes = {};
  for (const field of ['bio', 'city', 'stamp']) {
    if (typeof req.body?.[field] === 'string') changes[field] = req.body[field];
  }
  const user = await User.findByIdAndUpdate(req.user.id, changes, {
    returnDocument: 'after',
    runValidators: true,
  }).select(`${CARD} email`);
  if (!user) throw new HttpError(401, 'Please log in again');
  const { _id, username, email, bio, city, stamp } = user;
  res.json({ user: { id: _id, username, email, bio, city, stamp } });
}

// GET /api/users/me/activity  (opening it marks everything as seen)
export async function getActivity(req, res) {
  const events = await Post.aggregate([
    ...activityStages(req.user.id),
    { $sort: { 'event.at': -1 } },
    { $limit: 40 },
    { $lookup: { from: 'users', localField: 'event.user', foreignField: '_id', as: 'person' } },
    {
      $project: {
        _id: 0,
        postId: '$_id',
        postText: 1,
        type: '$event.type',
        text: '$event.text',
        username: '$event.username',
        at: '$event.at',
        stamp: { $ifNull: [{ $first: '$person.stamp' }, ''] },
      },
    },
  ]);
  await User.updateOne({ _id: req.user.id }, { activitySeenAt: new Date() });
  res.json({ events });
}

// GET /api/users/:username
export async function getProfile(req, res) {
  const user = await findUser(req.params.username, `${CARD} following createdAt`);
  const [followers, followedByMe, [totals]] = await Promise.all([
    User.countDocuments({ following: user._id }),
    req.user ? User.exists({ _id: req.user.id, following: user._id }) : null,
    Post.aggregate([
      { $match: { author: user._id } },
      { $group: { _id: null, posts: { $sum: 1 }, likes: { $sum: '$likesCount' } } },
    ]),
  ]);
  const { following = [], ...profile } = user;
  res.json({
    profile: {
      ...profile,
      followers,
      following: following.length,
      posts: totals?.posts ?? 0,
      likes: totals?.likes ?? 0,
      followedByMe: Boolean(followedByMe),
    },
  });
}

async function setFollow(req, res, operator, followedByMe) {
  const { _id } = await findUser(req.params.username);
  if (_id.toString() === req.user.id) throw new HttpError(400, "You can't follow yourself");
  await User.updateOne({ _id: req.user.id }, { [operator]: { following: _id } });
  res.json({ followedByMe, followers: await User.countDocuments({ following: _id }) });
}

// POST and DELETE /api/users/:username/follow
export const follow = (req, res) => setFollow(req, res, '$addToSet', true);
export const unfollow = (req, res) => setFollow(req, res, '$pull', false);
