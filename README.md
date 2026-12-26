# Orbit Social

A mini social post app. Sign up, post text or a photo, and like and comment on what others share. The design takes its cues from the TaskPlanet app: a blue bar with a raised active icon, pill filters and white cards.

**Live app:** https://orbit-social-virid.vercel.app

The backend runs on a free plan that sleeps when nobody is using it, so the first visit can take about a minute.

<p>
  <img src="docs/desktop.png" alt="The feed on a desktop" height="380">
  <img src="docs/phone.png" alt="The feed on a phone" height="380">
</p>

## Features

- Sign up and log in with email and password
- Post text, a photo, or both
- Public feed with infinite scroll. Anyone can read it, and an account is needed to post, like or comment
- Likes and comments show instantly, and are undone if the request fails
- See the usernames of everyone who liked or commented
- Sort by newest, most liked or most commented
- See and delete your own posts
- Double-tap a photo to like it
- Works from 320px phones up to desktop

## Tech stack

| Part | Tools |
| --- | --- |
| Frontend | React, Vite, Material UI, React Router |
| Backend | Node.js, Express, Mongoose |
| Database | MongoDB, with two collections: `users` and `posts` |

## Run it on your computer

You need Node.js 20.19 or newer and a MongoDB address (a local one, or a free Atlas cluster).

**Backend**

```bash
cd backend
npm install
cp .env.example .env     # then fill in MONGO_URI and JWT_SECRET
npm run dev              # http://localhost:5000
```

**Frontend**, in a second terminal

```bash
cd frontend
npm install
cp .env.example .env
npm run dev              # http://localhost:5173
```

**Tests** need a MongoDB. They empty the database named in `TEST_MONGO_URI`, which is `orbit_test` on localhost by default.

```bash
cd backend
npm test
```

## Folders

```
backend/src
  models/        User and Post
  controllers/   what each request does
  routes/        which address runs which controller
  middleware/    login check, image upload, errors
  utils/         tokens, pagination, image type check
frontend/src
  api/           every call to the backend
  context/       the logged-in user, and pop-up messages
  hooks/         useFeed: loads and holds the feed
  components/    cards, dialogs, navigation
  pages/         feed, and login/signup
```

## API

| Method | Path | Login | What it does |
| --- | --- | --- | --- |
| POST | `/api/auth/signup` | | Create an account |
| POST | `/api/auth/login` | | Log in |
| GET | `/api/posts?sort=latest\|likes\|comments&cursor=&mine=true` | for `mine` | One page of the feed |
| POST | `/api/posts` | yes | Create a post (`text`, `image`, or both) |
| DELETE | `/api/posts/:id` | yes | Delete your own post |
| GET | `/api/posts/:id/image` | | The post's photo |
| POST, DELETE | `/api/posts/:id/like` | yes | Like, unlike |
| GET | `/api/posts/:id/likes` | | Usernames of people who liked it |
| GET, POST | `/api/posts/:id/comments` | POST only | Read or add comments |

## Design choices

- **Two collections.** Likes and comments are stored inside each post, with the username beside the user id. The feed needs no joins.
- **Cursor pagination.** Each page starts after the last post seen, using an index, so deep pages stay fast and new posts do not cause repeats.
- **Atomic likes.** "Not liked yet" and "add the like" are one database operation, so a double tap cannot count twice.
- **Photos in MongoDB.** Render's free disk is wiped on restart. The browser shrinks photos to 1280px first, and the feed query never loads them. A larger app would use object storage such as S3 or Cloudinary.

## Deploy

1. **MongoDB Atlas:** create a free cluster and a database user, and copy the connection string. Add `/orbit` before the `?`.
2. **Render:** New > Blueprint, choose this repository, and paste the connection string as `MONGO_URI`. `render.yaml` does the rest. Then open the service's **Connect > Outbound** list and add those address ranges to the IP access list in Atlas, or the server can't reach the database.
3. **Vercel:** import this repository, set the root directory to `frontend`, and add `VITE_API_URL` with the Render address.

After adding or changing `VITE_API_URL`, redeploy on Vercel, because the address is built into the page.
