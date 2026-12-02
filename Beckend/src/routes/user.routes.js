import express from "express";
import mongoose from "mongoose";
import User from "../models/user.model.js";
import Property from "../models/property.model.js";
import { protect, authorize } from "../middleware/auth.middleware.js";
import { deleteFile } from "../../services/storage.service.js";

const router = express.Router();

const VALID_ROLES = new Set(["admin", "owner", "agent", "tenant"]);

// GET /api/users - List users (Admin only)
router.get("/", protect, authorize("admin"), async (req, res) => {
  const { role, status, search } = req.query;
  const query = {};

  if (role && VALID_ROLES.has(role)) query.role = role;
  if (status === "active") query.isActive = true;
  if (status === "suspended") query.isActive = false;
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];
  }

  const users = await User.find(query).sort({ createdAt: -1 });
  res.status(200).json({ users: users.map((u) => u.toSafeJSON()) });
});

// POST /api/users - Create user with any role (Admin only)
router.post("/", protect, authorize("admin"), async (req, res) => {
  const { name, email, password, phone = "", role = "tenant", isActive = true } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Name, email, and password are required." });
  }
  if (!VALID_ROLES.has(role)) {
    return res.status(400).json({ message: "Invalid role specified." });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters." });
  }

  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    return res.status(409).json({ message: "A user with this email already exists." });
  }

  const user = await User.create({
    name: name.trim(),
    email: email.toLowerCase().trim(),
    password,
    phone: phone.trim(),
    role,
    isActive: Boolean(isActive),
  });

  res.status(201).json({
    message: "User created successfully",
    user: user.toSafeJSON(),
  });
});

// GET /api/users/agents - List active agents (for Owners & Admins assigning agents)
router.get("/agents", protect, authorize("owner", "admin"), async (req, res) => {
  const agents = await User.find({ role: "agent", isActive: true })
    .select("name email phone profileImageUrl")
    .sort({ name: 1 });
  res.status(200).json({ agents });
});

// GET /api/users/saved - Get saved/favourite properties for logged-in user
router.get("/saved", protect, async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: "savedProperties",
    populate: { path: "owner assignedAgent", select: "name email phone profileImageUrl" },
  });
  res.status(200).json({ savedProperties: user?.savedProperties || [] });
});

// POST /api/users/saved/:propertyId - Toggle saved property
router.post("/saved/:propertyId", protect, async (req, res) => {
  const { propertyId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(propertyId)) {
    return res.status(400).json({ message: "Invalid property ID." });
  }

  const property = await Property.findById(propertyId);
  if (!property) {
    return res.status(404).json({ message: "Property not found." });
  }

  const user = await User.findById(req.user._id);
  const exists = user.savedProperties.some((id) => id.toString() === propertyId);

  if (exists) {
    user.savedProperties = user.savedProperties.filter((id) => id.toString() !== propertyId);
  } else {
    user.savedProperties.push(propertyId);
  }
  await user.save();

  res.status(200).json({
    saved: !exists,
    savedProperties: user.savedProperties,
  });
});

// PUT /api/users/:id - Update authorized profile (self or Admin)
router.put("/:id", protect, async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid user ID." });
  }

  const isAdmin = req.user.role === "admin";
  const isSelf = req.user._id.toString() === id;

  if (!isAdmin && !isSelf) {
    return res.status(403).json({ message: "You are not authorized to update another user's profile." });
  }

  const targetUser = await User.findById(id);
  if (!targetUser) {
    return res.status(404).json({ message: "User not found." });
  }

  const { name, phone, role, profileImageUrl, profileImageFileId } = req.body;

  if (name !== undefined && name.trim().length >= 2) {
    targetUser.name = name.trim();
  }
  if (phone !== undefined) {
    targetUser.phone = phone.trim();
  }

  // Only Admin can change role
  if (role !== undefined) {
    if (!isAdmin) {
      return res.status(403).json({ message: "Only an Admin can modify user roles." });
    }
    if (!VALID_ROLES.has(role)) {
      return res.status(400).json({ message: "Invalid role specified." });
    }
    if (isSelf && role !== "admin") {
      return res.status(400).json({ message: "Admin cannot demote their own active admin account." });
    }
    targetUser.role = role;
  }

  // Handle ImageKit profile image replacement
  if (profileImageUrl !== undefined && profileImageFileId !== undefined) {
    if (profileImageUrl && !profileImageFileId) {
      return res.status(400).json({ message: "Profile image must be uploaded via ImageKit (fileId required)." });
    }
    if (
      targetUser.profileImageFileId &&
      targetUser.profileImageFileId !== profileImageFileId
    ) {
      await deleteFile(targetUser.profileImageFileId);
    }
    targetUser.profileImageUrl = profileImageUrl;
    targetUser.profileImageFileId = profileImageFileId;
  }

  await targetUser.save();
  res.status(200).json({
    message: "Profile updated successfully",
    user: targetUser.toSafeJSON(),
  });
});

// PATCH /api/users/:id/status - Activate/suspend account (Admin only)
router.patch("/:id/status", protect, authorize("admin"), async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid user ID." });
  }

  if (req.user._id.toString() === id) {
    return res.status(400).json({ message: "You cannot suspend your own Admin account." });
  }

  const targetUser = await User.findById(id);
  if (!targetUser) {
    return res.status(404).json({ message: "User not found." });
  }

  const nextStatus =
    typeof req.body.isActive === "boolean" ? req.body.isActive : !targetUser.isActive;
  targetUser.isActive = nextStatus;
  await targetUser.save();

  res.status(200).json({
    message: `User ${nextStatus ? "activated" : "suspended"} successfully`,
    user: targetUser.toSafeJSON(),
  });
});

export default router;
