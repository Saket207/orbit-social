// Runs against a real MongoDB: set TEST_MONGO_URI, or have one on localhost.
// The test database is emptied first, so never point this at real data.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';

process.env.JWT_SECRET = 'test-secret';
const { default: app } = await import('../src/app.js');
const { default: User } = await import('../src/models/User.js');
const { default: Post } = await import('../src/models/Post.js');

const api = request(app);
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64'
);
const PASSWORD = 'password123';
let asha, ravi;

const signup = async (username) => {
  const res = await api
    .post('/api/auth/signup')
    .send({ username, email: `${username}@example.com`, password: PASSWORD });
  assert.equal(res.status, 201);
  return { Authorization: `Bearer ${res.body.token}` };
};
const newPost = async (auth, text) =>
  (await api.post('/api/posts').set(auth).field('text', text)).body.post;

before(async () => {
  await mongoose.connect(process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/orbit_test');
  await mongoose.connection.dropDatabase();
  await Promise.all([User.init(), Post.init()]);
  asha = await signup('asha');
  ravi = await signup('ravi');
});
after(() => mongoose.disconnect());

test('signup rejects duplicates, weak passwords and bad input', async () => {
  const send = (body) => api.post('/api/auth/signup').send(body);
  const base = { username: 'newuser', email: 'new@example.com', password: PASSWORD };
  assert.equal((await send({ ...base, username: 'ASHA' })).status, 409);
  assert.equal((await send({ ...base, email: 'Asha@example.com' })).status, 409);
  assert.equal((await send({ ...base, password: 'short' })).status, 400);
  assert.equal((await send({ ...base, email: 'nope' })).status, 400);
  assert.equal((await send({ ...base, username: { $ne: null } })).status, 400);
  assert.equal((await send()).status, 400);
});

test('login works and never returns the password hash', async () => {
  const ok = await api.post('/api/auth/login').send({ email: 'ASHA@example.com', password: PASSWORD });
  assert.equal(ok.status, 200);
  assert.ok(ok.body.token);
  assert.ok(!JSON.stringify(ok.body).includes('Hash'));
  const bad = await api.post('/api/auth/login').send({ email: 'asha@example.com', password: 'wrongpass' });
  assert.equal(bad.status, 401);
  const injection = await api.post('/api/auth/login').send({ email: { $gt: '' }, password: PASSWORD });
  assert.equal(injection.status, 400);
});

test('a post needs text or an image, and an account', async () => {
  assert.equal((await api.post('/api/posts').field('text', 'hi')).status, 401);
  assert.equal((await api.post('/api/posts').set(asha).field('text', '  ')).status, 400);
  assert.equal((await api.post('/api/posts').set(asha).field('text', 'only text')).status, 201);

  const both = await api.post('/api/posts').set(asha).field('text', 'both').attach('image', PNG, 'a.png');
  assert.equal(both.status, 201);
  const only = await api.post('/api/posts').set(asha).attach('image', PNG, 'a.png');
  assert.equal(only.status, 201);
  assert.equal(only.body.post.hasImage, true);

  const image = await api.get(`/api/posts/${only.body.post._id}/image`);
  assert.equal(image.headers['content-type'], 'image/png');
  assert.deepEqual(image.body, PNG);
});

test('files that are not images, or are too big, are refused', async () => {
  const fake = await api
    .post('/api/posts')
    .set(asha)
    .attach('image', Buffer.from('<script>1</script>'), { filename: 'a.png', contentType: 'image/png' });
  assert.equal(fake.status, 400);
  const big = await api
    .post('/api/posts')
    .set(asha)
    .attach('image', Buffer.concat([PNG, Buffer.alloc(3 * 1024 * 1024)]), 'big.png');
  assert.equal(big.status, 413);
});

test('likes are counted once per person, even when sent together', async () => {
  const { _id } = await newPost(asha, 'like me');
  await Promise.all(Array.from({ length: 8 }, () => api.post(`/api/posts/${_id}/like`).set(ravi)));
  await api.post(`/api/posts/${_id}/like`).set(asha);

  const likes = await api.get(`/api/posts/${_id}/likes`);
  assert.deepEqual(likes.body.usernames, ['asha', 'ravi']);

  const feed = await api.get('/api/posts').set(ravi);
  const seen = feed.body.posts.find((p) => p._id === _id);
  assert.equal(seen.likesCount, 2);
  assert.equal(seen.likedByMe, true);
  assert.equal(seen.image, undefined);

  await api.delete(`/api/posts/${_id}/like`).set(ravi);
  const again = await api.delete(`/api/posts/${_id}/like`).set(ravi);
  assert.deepEqual(again.body, { likesCount: 1, likedByMe: false, recentLikers: ['asha'] });
});

test('comments save the username and update the count', async () => {
  const { _id } = await newPost(asha, 'comment on me');
  const res = await api.post(`/api/posts/${_id}/comments`).set(ravi).send({ text: ' Nice ' });
  assert.equal(res.status, 201);
  assert.equal(res.body.commentsCount, 1);
  assert.equal((await api.post(`/api/posts/${_id}/comments`).set(ravi).send({ text: ' ' })).status, 400);

  const { body } = await api.get(`/api/posts/${_id}/comments`);
  assert.equal(body.comments.length, 1);
  assert.equal(body.comments[0].username, 'ravi');
  assert.equal(body.comments[0].text, 'Nice');
});

test('only the author can delete a post', async () => {
  const { _id } = await newPost(asha, 'delete me');
  assert.equal((await api.delete(`/api/posts/${_id}`).set(ravi)).status, 404);
  assert.equal((await api.delete(`/api/posts/${_id}`).set(asha)).status, 204);
  assert.equal((await api.post(`/api/posts/${_id}/like`).set(ravi)).status, 404);
});

test('every sort order pages through all posts once, in order', async () => {
  for (let i = 0; i < 12; i++) await newPost(ravi, `page ${i}`);
  const total = await Post.countDocuments();

  for (const [sort, field] of [['latest', '_id'], ['likes', 'likesCount'], ['comments', 'commentsCount']]) {
    const all = [];
    let cursor = '';
    do {
      const { body } = await api.get('/api/posts').query({ sort, limit: 5, cursor });
      all.push(...body.posts);
      cursor = body.nextCursor;
    } while (cursor);
    assert.equal(new Set(all.map((p) => p._id)).size, total);
    assert.equal(all.length, total);
    for (let i = 1; i < all.length; i++) assert.ok(all[i - 1][field] >= all[i][field]);
  }
  assert.equal((await api.get('/api/posts?cursor=bad')).status, 400);
  assert.equal((await api.get('/api/posts/bad/likes')).status, 404);
});

test('"mine" shows only my posts and needs a login', async () => {
  assert.equal((await api.get('/api/posts?mine=true')).status, 401);
  const { body } = await api.get('/api/posts?mine=true&limit=30').set(ravi);
  assert.equal(body.posts.length, 12);
  assert.ok(body.posts.every((p) => p.username === 'ravi'));
});
