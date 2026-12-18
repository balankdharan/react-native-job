// Fills an empty database with two users and five sample videos.
//   npm run seed           adds the sample data if there are no users yet
//   npm run seed -- --reset  deletes everything first
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("./models/User");
const Video = require("./models/Video");

const MEDIA = path.join(__dirname, "seed-media");
const UPLOADS = path.join(__dirname, "uploads");

const USERS = [
  { username: "demo", email: "demo@example.com" },
  { username: "maya", email: "maya@example.com" },
];

const VIDEOS = [
  { file: "neon-city", by: "maya", title: "Neon city at night", prompt: "A quiet city skyline at night with flickering neon windows, slow camera pan" },
  { file: "ocean-sunset", by: "demo", title: "Ocean waves at sunset", prompt: "Layered ocean waves rolling under a big orange sunset, calm and slow" },
  { file: "northern-lights", by: "maya", title: "Northern lights", prompt: "Green and purple aurora moving over dark mountains with twinkling stars" },
  { file: "desert-dunes", by: "demo", title: "Desert dunes", prompt: "Warm desert dunes drifting under a pale sun, minimal flat colors" },
  { file: "rainy-forest", by: "maya", title: "Rain in the forest", prompt: "Steady rain falling through a dark pine forest, soft green light" },
];

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/aora");

  if (process.argv.includes("--reset")) {
    await Promise.all([User.deleteMany({}), Video.deleteMany({})]);
    console.log("Cleared users and videos.");
  } else if (await User.countDocuments()) {
    console.log("The database already has users, so nothing was added. Use --reset to start over.");
    return mongoose.disconnect();
  }

  fs.mkdirSync(UPLOADS, { recursive: true });
  const password = await bcrypt.hash("password123", 10);
  const users = {};
  for (const u of USERS) users[u.username] = await User.create({ ...u, password });

  // Oldest first, so the first video in the list ends up at the bottom of the feed.
  for (const [i, v] of VIDEOS.entries()) {
    for (const ext of ["mp4", "jpg"]) {
      fs.copyFileSync(path.join(MEDIA, `${v.file}.${ext}`), path.join(UPLOADS, `seed-${v.file}.${ext}`));
    }
    await Video.create({
      title: v.title,
      prompt: v.prompt,
      video: `/uploads/seed-${v.file}.mp4`,
      thumbnail: `/uploads/seed-${v.file}.jpg`,
      creator: users[v.by]._id,
      createdAt: new Date(Date.now() - (VIDEOS.length - i) * 3600 * 1000),
    });
  }

  console.log(`Added ${USERS.length} users and ${VIDEOS.length} videos.`);
  console.log("Sign in with demo@example.com / password123");
  await mongoose.disconnect();
};

run().catch((err) => {
  console.error("Seeding failed:", err.message);
  process.exit(1);
});
