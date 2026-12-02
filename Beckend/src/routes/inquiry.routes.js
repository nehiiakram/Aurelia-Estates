import express from "express";
import mongoose from "mongoose";
import Inquiry from "../models/inquiry.model.js";
import Property from "../models/property.model.js";
import { protect, authorize } from "../middleware/auth.middleware.js";

const router = express.Router();

// POST /api/inquiries - Tenant creates an inquiry on an Approved & Available property
router.post("/", protect, authorize("tenant"), async (req, res) => {
  const { propertyId, message } = req.body;

  if (!mongoose.Types.ObjectId.isValid(propertyId)) {
    return res.status(400).json({ message: "Valid propertyId is required." });
  }
  if (!message || !message.trim()) {
    return res.status(400).json({ message: "Inquiry message is required." });
  }

  const property = await Property.findById(propertyId);
  if (!property) {
    return res.status(404).json({ message: "Property not found." });
  }

  if (property.status !== "Approved" || property.availability !== "Available") {
    return res.status(400).json({
      message: "Inquiries can only be submitted for Approved and Available properties.",
    });
  }

  const inquiry = await Inquiry.create({
    property: property._id,
    tenant: req.user._id,
    message: message.trim(),
    status: "New",
  });

  const populated = await Inquiry.findById(inquiry._id)
    .populate({
      path: "property",
      select: "title location rent propertyType images owner assignedAgent availability status",
      populate: [
        { path: "owner", select: "name email phone" },
        { path: "assignedAgent", select: "name email phone" },
      ],
    })
    .populate("tenant", "name email phone profileImageUrl");

  res.status(201).json({
    message: "Inquiry sent successfully",
    inquiry: populated,
  });
});

// GET /api/inquiries - View inquiries scoped by role
router.get("/", protect, async (req, res) => {
  const query = {};

  if (req.user.role === "tenant") {
    query.tenant = req.user._id;
  } else if (req.user.role === "owner") {
    const owned = await Property.find({ owner: req.user._id }).select("_id");
    query.property = { $in: owned.map((p) => p._id) };
  } else if (req.user.role === "agent") {
    const assigned = await Property.find({ assignedAgent: req.user._id }).select("_id");
    query.property = { $in: assigned.map((p) => p._id) };
  }

  if (req.query.status && ["New", "Contacted", "Closed"].includes(req.query.status)) {
    query.status = req.query.status;
  }

  const inquiries = await Inquiry.find(query)
    .populate({
      path: "property",
      select: "title location rent propertyType images owner assignedAgent availability status",
      populate: [
        { path: "owner", select: "name email phone" },
        { path: "assignedAgent", select: "name email phone" },
      ],
    })
    .populate("tenant", "name email phone profileImageUrl")
    .sort({ createdAt: -1 });

  res.status(200).json({ inquiries });
});

// PATCH /api/inquiries/:id/status - Update inquiry status or internal notes
router.patch("/:id/status", protect, async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid inquiry ID." });
  }

  const inquiry = await Inquiry.findById(id).populate("property");
  if (!inquiry) {
    return res.status(404).json({ message: "Inquiry not found." });
  }

  const uid = req.user._id.toString();
  const isAdmin = req.user.role === "admin";
  const isOwner = inquiry.property?.owner?.toString() === uid;
  const isAssignedAgent = inquiry.property?.assignedAgent?.toString() === uid;
  const isTenantOwner = inquiry.tenant.toString() === uid;

  if (!isAdmin && !isOwner && !isAssignedAgent && !isTenantOwner) {
    return res.status(403).json({ message: "You are not authorized to update this inquiry." });
  }

  const { status, internalNotes, message } = req.body;

  if (req.user.role === "tenant") {
    if (status && status !== "Closed") {
      return res.status(403).json({ message: "Tenants can only close their own inquiries." });
    }
    if (status === "Closed") inquiry.status = "Closed";
    if (message && message.trim() && inquiry.status === "New") {
      inquiry.message = message.trim();
    }
  } else {
    if (status && !["New", "Contacted", "Closed"].includes(status)) {
      return res.status(400).json({ message: "Invalid inquiry status." });
    }
    if (status) inquiry.status = status;
    if (internalNotes !== undefined) inquiry.internalNotes = internalNotes.trim();
  }

  await inquiry.save();

  const updated = await Inquiry.findById(inquiry._id)
    .populate({
      path: "property",
      select: "title location rent propertyType images owner assignedAgent availability status",
    })
    .populate("tenant", "name email phone profileImageUrl");

  res.status(200).json({
    message: "Inquiry updated successfully",
    inquiry: updated,
  });
});

export default router;
