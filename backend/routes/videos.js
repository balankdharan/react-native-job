const express = require("express");
const path = require("path");
const crypto = require("crypto");
const multer = require("multer");
const Video = require("../models/Video");
const auth = require("../middleware/auth");

const router = express.Router();

const UPLOAD_DIR = path.join(__dirname, "..", "uploads");

const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, cb) =>
      cb(null, `${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`),
  }),
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ok =
      (file.fieldname === "video" && file.mimetype.startsWith("video/")) ||
      (file.fieldname === "thumbnail" && file.mimetype.startsWith("image/"));
    cb(ok ? null : new Error(`Wrong file type for ${file.fieldname}`), ok);
  },
});

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Adds `bookmarked` for the signed-in user.
const withBookmarks = (videos, user) => {
  const saved = new Set(user.bookmarks.map(String));
  return videos.map((v) => ({ ...v.toObject(), bookmarked: saved.has(String(v._id)) }));
};

const populate = (query) => query.populate("creator", "username");

// All videos, newest first. ?q= searches title and prompt.
router.get("/", auth, async (req, res) => {
  const { q } = req.query;
  const filter = q
    ? { $or: [{ title: new RegExp(escapeRegex(q), "i") }, { prompt: new RegExp(escapeRegex(q), "i") }] }
    : {};
  const videos = await populate(Video.find(filter).sort({ createdAt: -1 }));
  res.json(withBookmarks(videos, req.user));
});

// The newest few, for the "Latest Videos" row on the home screen.
router.get("/latest", auth, async (req, res) => {
  const videos = await populate(Video.find().sort({ createdAt: -1 }).limit(7));
  res.json(withBookmarks(videos, req.user));
});

// Videos posted by one user.
router.get("/user/:id", auth, async (req, res) => {
  const videos = await populate(Video.find({ creator: req.params.id }).sort({ createdAt: -1 }));
  res.json(withBookmarks(videos, req.user));
});

// The signed-in user's saved videos. ?q= searches them.
router.get("/bookmarks", auth, async (req, res) => {
  const { q } = req.query;
  const filter = { _id: { $in: req.user.bookmarks } };
  if (q) filter.$or = [{ title: new RegExp(escapeRegex(q), "i") }, { prompt: new RegExp(escapeRegex(q), "i") }];
  const videos = await populate(Video.find(filter).sort({ createdAt: -1 }));
  res.json(withBookmarks(videos, req.user));
});

// Upload a new video: multipart form with title, prompt, video and thumbnail files.
router.post(
  "/",
  auth,
  (req, res, next) =>
    upload.fields([{ name: "video", maxCount: 1 }, { name: "thumbnail", maxCount: 1 }])(req, res, (err) =>
      err ? res.status(400).json({ error: err.message }) : next()
    ),
  async (req, res) => {
    const { title = "", prompt = "" } = req.body;
    const video = req.files?.video?.[0];
    const thumbnail = req.files?.thumbnail?.[0];
    if (!title.trim() || !prompt.trim() || !video || !thumbnail) {
      return res.status(400).json({ error: "Please add a title, a video, a thumbnail and a prompt" });
    }
    const created = await Video.create({
      title,
      prompt,
      video: `/uploads/${video.filename}`,
      thumbnail: `/uploads/${thumbnail.filename}`,
      creator: req.user._id,
    });
    await created.populate("creator", "username");
    res.status(201).json({ ...created.toObject(), bookmarked: false });
  }
);

// Save or unsave a video.
router.post("/:id/bookmark", auth, async (req, res) => {
  const video = await Video.findById(req.params.id).catch(() => null);
  if (!video) return res.status(404).json({ error: "Video not found" });
  const index = req.user.bookmarks.findIndex((id) => String(id) === String(video._id));
  if (index >= 0) req.user.bookmarks.splice(index, 1);
  else req.user.bookmarks.push(video._id);
  await req.user.save();
  res.json({ bookmarked: index < 0 });
});

module.exports = router;
