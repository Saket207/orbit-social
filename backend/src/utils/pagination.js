import mongoose from 'mongoose';
import { HttpError } from './HttpError.js';

// Cursor pagination: instead of "skip 20 posts", the browser says "give me what
// comes after this post". MongoDB jumps there through an index, so page 100 is
// as fast as page 1, and new posts do not cause repeats while scrolling.

export const SORT_FIELDS = {
  latest: '_id', // an ObjectId starts with its creation time
  likes: 'likesCount',
  comments: 'commentsCount',
};

// "latest" cursor: <id>.   Other cursors: <count>_<id>, because counts can tie.
export function makeCursor(sort, post) {
  const field = SORT_FIELDS[sort];
  return field === '_id' ? String(post._id) : `${post[field]}_${post._id}`;
}

export function buildCursorFilter(sort, cursor) {
  if (!cursor) return {};
  const field = SORT_FIELDS[sort];
  const [, count, id] = /^(?:(\d{1,9})_)?([0-9a-f]{24})$/.exec(cursor) || [];
  if (!id || (field !== '_id') !== (count !== undefined)) {
    throw new HttpError(400, 'Invalid cursor');
  }

  const _id = { $lt: new mongoose.Types.ObjectId(id) };
  if (field === '_id') return { _id };
  return { $or: [{ [field]: { $lt: Number(count) } }, { [field]: Number(count), _id }] };
}
