import express from "express";
import mongoose from "mongoose";
import VisitRequest from "../models/visitRequest.model.js";
import Property from "../models/property.model.js";
import { protect, authorize } from "../middleware/auth.middleware.js";

const router = express.Router();

// POST /api/visits - Tenant requests a property visit
router.post("/", protect, authorize("tenant"), async (req, res) => {
  const { propertyId, preferredDate, preferredTime, message = "" } = req.body;

  if (!mongoose.Types.ObjectId.isValid(propertyId)) {
    return res.status(400).json({ message: "Valid propertyId is required." });
  }
  if (!preferredDate || !preferredTime || !preferredTime.trim()) {
    return res.status(400).json({ message: "Preferred date and time are required." });
  }

  const parsedDate = new Date(preferredDate);
  if (Number.isNaN(parsedDate.getTime())) {
    return res.status(400).json({ message: "Invalid preferred date format." });
  }

  const property = await Property.findById(propertyId);
  if (!property) {
    return res.status(404).json({ message: "Property not found." });
  }

  if (property.status !== "Approved" || property.availability !== "Available") {
    return res.status(400).json({
      message: "Visit requests are rejected for unapproved or unavailable properties.",
    });
  }

  const visit = await VisitRequest.create({
    property: property._id,
    tenant: req.user._id,
    preferredDate: parsedDate,
    preferredTime: preferredTime.trim(),
    message: message.trim(),
    status: "Pending",
  });

  const populated = await VisitRequest.findById(visit._id)
    .populate({
      path: "property",
      select: "title location rent propertyType images owner assignedAgent availability status",
      populate: [
        { path: "owner", select: "name email phone" },
        { path: "assignedAgent", select: "name email phone" },
      ],
    })
    .populate("tenant", "name email phone profileImageUrl")
    .populate("reviewedBy", "name email role");

  res.status(201).json({
    message: "Visit request submitted successfully",
    visit: populated,
  });
});

// GET /api/visits - View visit requests scoped by role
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

  if (
    req.query.status &&
    ["Pending", "Confirmed", "Rescheduled", "Rejected", "Cancelled", "Completed"].includes(req.query.status)
  ) {
    query.status = req.query.status;
  }

  const visits = await VisitRequest.find(query)
    .populate({
      path: "property",
      select: "title location rent propertyType images owner assignedAgent availability status",
      populate: [
        { path: "owner", select: "name email phone" },
        { path: "assignedAgent", select: "name email phone" },
      ],
    })
    .populate("tenant", "name email phone profileImageUrl")
    .populate("reviewedBy", "name email role")
    .sort({ createdAt: -1 });

  res.status(200).json({ visits });
});

// PATCH /api/visits/:id/status - Update visit request status
router.patch("/:id/status", protect, async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid visit request ID." });
  }

  const visit = await VisitRequest.findById(id).populate("property");
  if (!visit) {
    return res.status(404).json({ message: "Visit request not found." });
  }

  const uid = req.user._id.toString();
  const isAdmin = req.user.role === "admin";
  const isOwner = visit.property?.owner?.toString() === uid;
  const isAssignedAgent = visit.property?.assignedAgent?.toString() === uid;
  const isTenantOwner = visit.tenant.toString() === uid;

  const { status, rescheduledDate, rescheduledTime, internalNotes } = req.body;

  if (req.user.role === "tenant") {
    if (!isTenantOwner) {
      return res.status(403).json({ message: "You cannot modify another tenant's visit request." });
    }
    if (status !== "Cancelled") {
      return res.status(403).json({ message: "Tenants can only cancel their own pending visit requests." });
    }
    if (!["Pending", "Rescheduled"].includes(visit.status)) {
      return res.status(400).json({ message: "Only Pending or Rescheduled visit requests can be cancelled." });
    }
    visit.status = "Cancelled";
  } else {
    if (!isAdmin && !isOwner && !isAssignedAgent) {
      return res.status(403).json({
        message: "Only the property owner, assigned agent, or admin can update this visit request.",
      });
    }

    const allowedManagerStatuses = ["Confirmed", "Rescheduled", "Rejected", "Completed"];
    if (!allowedManagerStatuses.includes(status)) {
      return res.status(400).json({
        message: `Status must be one of: ${allowedManagerStatuses.join(", ")}.`,
      });
    }

    if (status === "Rescheduled") {
      if (!rescheduledDate || !rescheduledTime) {
        return res.status(400).json({
          message: "Rescheduled date and time are required when rescheduling a visit.",
        });
      }
      const parsedReschedule = new Date(rescheduledDate);
      if (Number.isNaN(parsedReschedule.getTime())) {
        return res.status(400).json({ message: "Invalid rescheduled date." });
      }
      visit.rescheduledDate = parsedReschedule;
      visit.rescheduledTime = rescheduledTime.trim();
    }

    visit.status = status;
    if (internalNotes !== undefined) {
      visit.internalNotes = internalNotes.trim();
    }
    visit.reviewedBy = req.user._id;
  }

  await visit.save();

  const updated = await VisitRequest.findById(visit._id)
    .populate({
      path: "property",
      select: "title location rent propertyType images owner assignedAgent availability status",
      populate: [
        { path: "owner", select: "name email phone" },
        { path: "assignedAgent", select: "name email phone" },
      ],
    })
    .populate("tenant", "name email phone profileImageUrl")
    .populate("reviewedBy", "name email role");

  res.status(200).json({
    message: `Visit request ${visit.status.toLowerCase()} successfully`,
    visit: updated,
  });
});

export default router;
