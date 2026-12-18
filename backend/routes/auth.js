const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const auth = require("../middleware/auth");

const router = express.Router();

const signToken = (user) =>
  jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "30d" });

router.post("/sign-up", async (req, res) => {
  try {
    const { username = "", email = "", password = "" } = req.body;
    if (!username.trim() || !email.trim() || !password) {
      return res.status(400).json({ error: "Please fill in all fields" });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }
    const taken = await User.findOne({
      $or: [{ email: email.toLowerCase().trim() }, { username: username.trim() }],
    });
    if (taken) {
      return res.status(409).json({ error: "That username or email is already in use" });
    }
    const user = await User.create({
      username,
      email,
      password: await bcrypt.hash(password, 10),
    });
    res.status(201).json({ token: signToken(user), user: user.toPublic() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not create the account" });
  }
});

router.post("/sign-in", async (req, res) => {
  try {
    const { email = "", password = "" } = req.body;
    if (!email.trim() || !password) {
      return res.status(400).json({ error: "Please fill in all fields" });
    }
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Wrong email or password" });
    }
    res.json({ token: signToken(user), user: user.toPublic() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not sign in" });
  }
});

router.get("/me", auth, (req, res) => {
  res.json({ user: req.user.toPublic() });
});

module.exports = router;
