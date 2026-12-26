import crypto from 'node:crypto';
import { readFile } from 'node:fs/promises';
import mongoose from 'mongoose';
import Post from '../models/Post.js';
import User from '../models/User.js';
import { findTags } from '../utils/text.js';
import { DEMO_USERNAME, people, posts } from './content.js';

// An id made from the time is the same on every run, so nothing is ever added twice.
const idFrom = (time) => mongoose.Types.ObjectId.createFromTime(Date.parse(time) / 1000);
const userIds = Object.fromEntries(people.map((person) => [person.username, idFrom(person.joined)]));
const postIds = Object.fromEntries(posts.map((post) => [post.key, idFrom(post.at)]));
const minutesAfter = (time, minutes) => new Date(Date.parse(time) + minutes * 60_000);

const readPrint = (name) => readFile(new URL(`./prints/${name}.jpg`, import.meta.url));

async function savePeople() {
  // Nobody knows this password, so sample accounts open only through the demo button.
  const passwordHash = await User.hashPassword(crypto.randomBytes(32).toString('hex'));
  const writes = people.map(({ username, bio, city, stamp, joined, follows = [], saves = [] }) => {
    const profile = {
      bio,
      city,
      stamp,
      following: follows.map((name) => userIds[name]),
      saved: saves.map((key) => postIds[key]),
      activitySeenAt: new Date('2026-12-25T00:00:00Z'), // leaves something new to see in Activity
    };
    const fixed = { username, email: `${username}@orbit.example`, passwordHash, createdAt: new Date(joined) };
    return {
      updateOne: {
        filter: { _id: userIds[username] },
        update: { $set: profile, $setOnInsert: fixed },
        upsert: true,
        timestamps: false,
      },
    };
  });
  await User.bulkWrite(writes);
}

async function savePosts() {
  const existing = await Post.distinct('_id', { _id: { $in: Object.values(postIds) } });
  const have = new Set(existing.map(String));

  const writes = await Promise.all(
    posts.map(async ({ key, by, at, design, text, print, likes = [], comments = [] }) => {
      const update = { $set: { text, tags: findTags(text) }, $unset: { editedAt: '' } };
      // Likes and comments from visitors are kept, so these are written only for a missing post.
      if (!have.has(String(postIds[key]))) {
        update.$setOnInsert = {
          author: userIds[by],
          username: by,
          design,
          createdAt: new Date(at),
          likes: likes.map((name, i) => ({ user: userIds[name], username: name, createdAt: minutesAfter(at, 9 * (i + 1)) })),
          comments: comments.map(([name, comment], i) => ({
            _id: new mongoose.Types.ObjectId(),
            user: userIds[name],
            username: name,
            text: comment,
            createdAt: minutesAfter(at, 14 * (i + 1)),
          })),
          likesCount: likes.length,
          commentsCount: comments.length,
          ...(print && { image: { data: await readPrint(print), contentType: 'image/jpeg' } }),
        };
      }
      return { updateOne: { filter: { _id: postIds[key] }, update, upsert: true, timestamps: false } };
    })
  );
  await Post.bulkWrite(writes);
}

// Adds the sample people and posts, and repairs them if a visitor changed or deleted something.
export async function seedDemo() {
  await savePeople();
  await savePosts();
}

export const findDemoUser = () => User.findOne({ username: DEMO_USERNAME });
