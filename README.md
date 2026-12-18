# Aora

A video sharing app built with React Native and Expo. Sign up, browse a feed of short videos, play them in the app, save the ones you like, search, and upload your own video with a thumbnail and the prompt or idea behind it.

The app runs on Android and iOS (through Expo Go) and in the browser. The backend is a small Express + MongoDB API in the `backend/` folder.

## Screenshots

| Welcome | Home | Search |
|:---:|:---:|:---:|
| <img src="image1.jpg" width="230" alt="Welcome screen"> | <img src="image2.jpg" width="230" alt="Home feed with the latest videos"> | <img src="image3.jpg" width="230" alt="Search results"> |

| Saved videos | Upload | Profile |
|:---:|:---:|:---:|
| <img src="image4.jpg" width="230" alt="Bookmarked videos"> | <img src="image5.jpg" width="230" alt="Upload form"> | <img src="image6.jpg" width="230" alt="Profile with the user's posts"> |

## Features

- Sign up and sign in (passwords hashed with bcrypt, JWT sessions that stay signed in)
- Home feed with a "Latest Videos" row, pull to refresh
- Play videos inside the app
- Search videos by title or prompt
- Bookmark videos and search your saved ones
- Upload a video with a title, thumbnail and prompt
- Profile with your posts and log out

## Tech

- **App:** React Native 0.85, Expo SDK 56, Expo Router, NativeWind (Tailwind), expo-video, expo-image-picker
- **Backend:** Node.js, Express, MongoDB with Mongoose, JWT, Multer for uploads

## Getting started

```bash
git clone https://github.com/balankdharan/react-native-job.git
cd react-native-job
```

### 1. Start the backend

Pick one of the two options.

**Option A: Node.js + MongoDB on your machine**

You need Node.js 20+ and MongoDB running locally.

```bash
cd backend
npm install
cp .env.example .env     # change JWT_SECRET to any long random string
npm run seed             # adds two users and five sample videos
npm run dev
```

`backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/aora
JWT_SECRET=change-this-to-a-long-random-string
```

**Option B: Docker**

```bash
docker compose up --build
```

This starts MongoDB and the API on port 5000 and adds the sample data on the first start. Stop it with `docker compose down` (add `-v` to also delete the data and uploads).

Either way, the API runs at [http://localhost:5000/api/health](http://localhost:5000/api/health).

### 2. Start the app

In a second terminal, from the project root:

```bash
npm install
npx expo start
```

- **In the browser:** press `w`, or open [http://localhost:8081](http://localhost:8081).
- **On your phone:** install **Expo Go** from the App Store or Play Store and scan the QR code in the terminal. Your phone and computer need to be on the same Wi-Fi. If Windows asks about the firewall for Node.js, allow it on private networks so the phone can reach ports 8081 and 5000.

The app finds the backend by itself: in the browser it uses `localhost:5000`, and in Expo Go it uses your computer's address on port 5000. If your backend runs somewhere else, copy `.env.example` to `.env` and set `EXPO_PUBLIC_API_URL`.

### Demo account

| Email | Password |
|---|---|
| demo@example.com | password123 |

There's also `maya@example.com` with the same password. To reset the sample data, run `npm run seed -- --reset` in `backend/`.

## API

All routes start with `/api`. Everything except sign-up and sign-in needs an `Authorization: Bearer <token>` header.

| Method | Path | What it does |
|---|---|---|
| POST | `/auth/sign-up` | Create an account: `{ username, email, password }` |
| POST | `/auth/sign-in` | Sign in: `{ email, password }` |
| GET | `/auth/me` | The signed-in user |
| GET | `/videos` | All videos, newest first. `?q=` searches title and prompt |
| GET | `/videos/latest` | The 7 newest videos |
| GET | `/videos/user/:id` | Videos posted by one user |
| GET | `/videos/bookmarks` | Your saved videos. `?q=` searches them |
| POST | `/videos` | Upload: multipart form with `title`, `prompt`, `video` and `thumbnail` |
| POST | `/videos/:id/bookmark` | Save or unsave a video |

Uploaded files are stored in `backend/uploads` and served from `/uploads`.

## Project structure

```
app/                 Screens (Expo Router)
  (auth)/            Sign in, sign up
  (tabs)/            Home, Bookmark, Create, Profile
  search/[query].jsx Search results
components/          Video card, player, search box, form fields...
context/             Signed-in user state
lib/                 API client and fetch hook
backend/
  models/            User and Video
  routes/            Auth and video routes
  seed.js            Sample users and videos
  seed-media/        Sample clips and thumbnails used by the seed
docker-compose.yml   MongoDB + API
```
