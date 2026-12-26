# Orbit Social

A full-stack social app where every post is a postcard. You get your own postage stamp, your city goes on the postmark, and a like comes down as a red ink stamp. The look is taken from 1970s travel posters and airmail.

**[Open the live app](https://orbit-social-virid.vercel.app)** · **[Watch the demo with voiceover](https://orbit-social-virid.vercel.app/demo.mp4)**

<a href="https://orbit-social-virid.vercel.app/demo.mp4"><img src="docs/video.jpg" alt="Play the demo video" width="720"></a>

## Try it in one click

Press **Try the demo** on the home page. It opens an account that already has posts, likes, comments, follows and unread activity, so there is no form to fill in. The sample people and posts are made up for the demo, and anything a visitor changes in them is put back the next time someone opens it.

To test signing up, press **Autofill sample details** on the sign-up page. When writing a post, **Autofill** adds a message, a card design and a picture.

The backend runs on a free plan that sleeps when nobody is using it, so the first visit can take about a minute.

## Screenshots

<img src="docs/desktop.png" alt="The feed on a desktop" width="640">

<p>
  <img src="docs/write.png" alt="Writing a postcard" height="380">
  <img src="docs/phone.png" alt="The feed on a phone" height="380">
</p>

## Features

**Posts**
- Text, a photo, or both, on one of five card designs
- Six ready-made prints for people with no photo to share
- Likes and comments show instantly, and are undone if the request fails
- See the usernames of everyone who liked or commented
- Edit and delete your own posts, and delete comments on them
- Save posts for later, and share a link to any post
- Hashtags, @usernames and web addresses become links

**People**
- Sign up and log in with email and password
- Profiles with a stamp to choose, a city, a bio and totals
- Follow people, with a feed of only their posts
- Activity page with a count of new likes and comments

**Finding things**
- Public feed with infinite scroll. Anyone can read it
- Sort by newest, most liked or most commented
- Search posts and people, and browse popular hashtags

**Look and movement**
- A 3D planet with postcards in orbit, made with three.js. Drag to spin it
- Cards lean towards the mouse, turn over to show the picture side, and fly off when posted
- Light and dark themes
- Works from 320px phones up to desktop
- Movement is turned off for people who ask their device for less of it

## Tech stack

| Part | Tools |
| --- | --- |
| Frontend | React, Vite, Material UI, React Router, three.js |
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
  demo/          sample people and posts for the demo account
  controllers/   what each request does
  routes/        which address runs which controller
  middleware/    login check, image upload, errors
  utils/         tokens, pagination, hashtags, image type check
frontend/src
  api/           every call to the backend
  context/       the logged-in user, the write dialog, and pop-up messages
  hooks/         useFeed: loads and holds the feed
  components/    postcards, stamps, dialogs, menus, the 3D planet
  pages/         feed, explore, profile, post, saved, activity, login/signup
  utils/         card designs, photo shrinking, dates
```

## API

| Method | Path | Login | What it does |
| --- | --- | --- | --- |
| POST | `/api/auth/signup` | | Create an account |
| POST | `/api/auth/login` | | Log in |
| POST | `/api/auth/demo` | | Open the demo account and restore its sample content |
| GET | `/api/posts?sort=latest\|likes\|comments&cursor=` | | One page of the feed |
| GET | the same, with `author=`, `tag=` or `q=` | | Posts by one person, with one hashtag, or matching a search |
| GET | the same, with `list=following\|saved` or `mine=true` | yes | Posts from people you follow, saved posts, your posts |
| POST | `/api/posts` | yes | Create a post (`text`, `image`, or both, and `design`) |
| GET | `/api/posts/:id` | | One post |
| PATCH, DELETE | `/api/posts/:id` | yes | Edit or delete your own post |
| GET | `/api/posts/:id/image` | | The post's photo |
| POST, DELETE | `/api/posts/:id/like` | yes | Like, unlike |
| POST, DELETE | `/api/posts/:id/save` | yes | Save, remove from saved |
| GET | `/api/posts/:id/likes` | | Usernames of people who liked it |
| GET, POST | `/api/posts/:id/comments` | POST only | Read or add comments |
| DELETE | `/api/posts/:id/comments/:commentId` | yes | Delete your comment, or one on your post |
| GET | `/api/posts/tags` | | Popular hashtags |
| GET | `/api/users?q=` | | Find people, or suggestions without `q` |
| GET, PATCH | `/api/users/me` | yes | Your profile, follows and unread count |
| GET | `/api/users/me/activity` | yes | Likes and comments on your posts |
| GET | `/api/users/:username` | | A public profile |
| POST, DELETE | `/api/users/:username/follow` | yes | Follow, unfollow |

## Design choices

- **Two collections.** Likes and comments are stored inside each post, with the username beside the user id. Follows and saved posts are lists of ids inside the user.
- **Cursor pagination.** Each page starts after the last post seen, using an index, so deep pages stay fast and new posts do not cause repeats.
- **Atomic likes.** "Not liked yet" and "add the like" are one database operation, so a double tap cannot count twice.
- **Paper stays paper.** A postcard sets its own light or dark colours with a `data-light` or `data-dark` attribute, so it looks the same in both themes.
- **3D loads last.** three.js is in its own file, fetched after the page, so it doesn't hold up the feed. It pauses when it is off the screen.
- **A demo that repairs itself.** The sample content has fixed ids, so adding it again never makes copies. Likes and comments from visitors are kept. Nobody can log in to the sample accounts with a password.
- **Photos in MongoDB.** Render's free disk is wiped on restart. The browser shrinks photos to 1280px first, and the feed query never loads them. A larger app would use object storage such as S3 or Cloudinary.

## Deploy

1. **MongoDB Atlas:** create a free cluster and a database user, and copy the connection string. Add `/orbit` before the `?`.
2. **Render:** New > Blueprint, choose this repository, and paste the connection string as `MONGO_URI`. `render.yaml` does the rest. Then open the service's **Connect > Outbound** list and add those address ranges to the IP access list in Atlas, or the server can't reach the database.
3. **Vercel:** import this repository, set the root directory to `frontend`, and add `VITE_API_URL` with the Render address.

After adding or changing `VITE_API_URL`, redeploy on Vercel, because the address is built into the page.

## Picture credits

The six prints in `frontend/public/prints` were made by turning free photos into three-colour halftones.

| Print | Original |
| --- | --- |
| Rocket | SpaceX, public domain |
| Earth | NASA Blue Marble map, public domain |
| Deep space | NASA, Hubble eXtreme Deep Field, public domain |
| Coffee | Rachel Michetti, CC0 |
| Cat | Stefan van der Walt, CC0 |
| Photographer | Lav Varshney, CC0 |

Fonts: Shrikhand, Familjen Grotesk and Barlow Condensed, all under the SIL Open Font License.
