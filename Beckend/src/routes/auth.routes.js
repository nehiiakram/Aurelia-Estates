import express from "express";
import User from "../models/user.model.js";
import { signToken } from "../utils/jwt.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

const PUBLIC_ROLES = new Set(["tenant", "owner", "agent"]);

function setAuthCookie(res, token) {
  const isProd = process.env.NODE_ENV === "production";
  res.cookie("token", token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

// POST /api/auth/register
router.post("/register", async (req, res) => {
  const { name, email, password, phone = "", role = "tenant", profileImageUrl = "", profileImageFileId = "" } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Name, email, and password are required." });
  }

  if (password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters." });
  }

  if (role === "admin" || !PUBLIC_ROLES.has(role)) {
    return res.status(403).json({
      message: "Public signup cannot assign Admin or invalid roles. Choose tenant, owner, or agent.",
    });
  }

  const normalizedEmail = email.toLowerCase().trim();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    return res.status(409).json({ message: "An account with this email already exists." });
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password,
    phone: phone.trim(),
    role,
    profileImageUrl,
    profileImageFileId,
    isActive: true,
  });

  const token = signToken(user);
  setAuthCookie(res, token);

  res.status(201).json({
    message: "Account registered successfully",
    token,
    user: user.toSafeJSON(),
  });
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");
  if (!user) {
    return res.status(401).json({ message: "Invalid email or password." });
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return res.status(401).json({ message: "Invalid email or password." });
  }

  if (!user.isActive) {
    return res.status(403).json({ message: "Your account is suspended. Please contact an administrator." });
  }

  const token = signToken(user);
  setAuthCookie(res, token);

  res.status(200).json({
    message: "Login successful",
    token,
    user: user.toSafeJSON(),
  });
});

// POST /api/auth/logout
router.post("/logout", (req, res) => {
  res.clearCookie("token");
  res.status(200).json({ message: "Logged out successfully" });
});

// GET /api/auth/me
router.get("/me", protect, async (req, res) => {
  res.status(200).json({ user: req.user.toSafeJSON() });
});

export default router;
