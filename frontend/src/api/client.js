// Every request to the backend goes through this file.
const BASE = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api`;
const SESSION_KEY = 'orbit.session';

export function loadSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}
export const saveSession = (session) =>
  session
    ? localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    : localStorage.removeItem(SESSION_KEY);

// AuthContext sets this, so an expired login signs the user out everywhere.
let onUnauthorized = () => {};
export const setUnauthorizedHandler = (handler) => {
  onUnauthorized = handler;
};

async function request(path, { method = 'GET', body, signal } = {}) {
  const headers = {};
  const token = loadSession()?.token;
  if (token) headers.Authorization = `Bearer ${token}`;

  // FormData (used for images) sets its own content type. Everything else is JSON.
  let payload = body;
  if (body && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(BASE + path, { method, headers, body: payload, signal });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new Error('Could not reach the server. Check your connection and try again.');
  }

  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && token) onUnauthorized();
    throw new Error(data?.message || 'Something went wrong. Please try again.');
  }
  return data;
}

export const api = {
  signup: (body) => request('/auth/signup', { method: 'POST', body }),
  login: (body) => request('/auth/login', { method: 'POST', body }),
  demo: () => request('/auth/demo', { method: 'POST' }),
  getFeed: (params, signal) => request(`/posts?${new URLSearchParams(params)}`, { signal }),
  createPost: (formData) => request('/posts', { method: 'POST', body: formData }),
  deletePost: (id) => request(`/posts/${id}`, { method: 'DELETE' }),
  setLike: (id, liked) => request(`/posts/${id}/like`, { method: liked ? 'POST' : 'DELETE' }),
  getLikes: (id) => request(`/posts/${id}/likes`),
  getComments: (id) => request(`/posts/${id}/comments`),
  addComment: (id, text) => request(`/posts/${id}/comments`, { method: 'POST', body: { text } }),
  deleteComment: (id, commentId) => request(`/posts/${id}/comments/${commentId}`, { method: 'DELETE' }),
  getPost: (id) => request(`/posts/${id}`),
  editPost: (id, text) => request(`/posts/${id}`, { method: 'PATCH', body: { text } }),
  setSaved: (id, saved) => request(`/posts/${id}/save`, { method: saved ? 'POST' : 'DELETE' }),
  getTags: () => request('/posts/tags'),

  getMe: () => request('/users/me'),
  updateMe: (body) => request('/users/me', { method: 'PATCH', body }),
  getActivity: () => request('/users/me/activity'),
  getUsers: (q = '') => request(`/users?${new URLSearchParams({ q })}`),
  getProfile: (username) => request(`/users/${encodeURIComponent(username)}`),
  setFollow: (username, on) => request(`/users/${username}/follow`, { method: on ? 'POST' : 'DELETE' }),
};

export const imageUrl = (id) => `${BASE}/posts/${id}/image`;
