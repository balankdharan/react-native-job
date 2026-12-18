require("dotenv").config();
const fs = require("fs");
const path = require("path");
const express = require("express");
require("express-async-errors");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
const PORT = process.env.PORT || 5000;

fs.mkdirSync(path.join(__dirname, "uploads"), { recursive: true });

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/videos", require("./routes/videos"));

// Errors thrown in route handlers end up here.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong" });
});

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is missing. Copy .env.example to .env first.");
  process.exit(1);
}

mongoose
  .connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/aora")
  .then(() => {
    console.log("Connected to MongoDB");
    // 0.0.0.0 so a phone on the same Wi-Fi can reach it.
    app.listen(PORT, "0.0.0.0", () => console.log(`API running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("Could not connect to MongoDB:", err.message);
    process.exit(1);
  });
