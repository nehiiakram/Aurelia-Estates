import express from "express";
import mongoose from "mongoose";
import Assignment from "../models/assignment.model.js";
import Property from "../models/property.model.js";
import User from "../models/user.model.js";
import { protect, authorize } from "../middleware/auth.middleware.js";

const router = express.Router();

// POST /api/assignments - Assign an active Agent to a Property (Owner of property or Admin)
router.post("/", protect, authorize("owner", "admin"), async (req, res) => {
  const { propertyId, agentId } = req.body;

  if (!mongoose.Types.ObjectId.isValid(propertyId) || !mongoose.Types.ObjectId.isValid(agentId)) {
    return res.status(400).json({ message: "Valid propertyId and agentId are required." });
  }

  const [property, agent] = await Promise.all([
    Property.findById(propertyId),
    User.findById(agentId),
  ]);

  if (!property) {
    return res.status(404).json({ message: "Property not found." });
  }

  if (req.user.role === "owner" && property.owner.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "You can only assign agents to your own properties." });
  }

  if (!agent || agent.role !== "agent") {
    return res.status(400).json({ message: "Selected user must be a valid Agent account." });
  }

  if (!agent.isActive) {
    return res.status(400).json({ message: "Cannot assign a suspended Agent account." });
  }

  property.assignedAgent = agent._id;
  await property.save();

  const assignment = await Assignment.create({
    property: property._id,
    agent: agent._id,
    assignedBy: req.user._id,
    assignedAt: new Date(),
  });

  const populated = await Assignment.findById(assignment._id)
    .populate("property", "title location rent status availability images")
    .populate("agent", "name email phone profileImageUrl")
    .populate("assignedBy", "name email role");

  res.status(201).json({
    message: `Agent ${agent.name} assigned to ${property.title}`,
    assignment: populated,
  });
});

// GET /api/assignments - View assignments based on role
router.get("/", protect, authorize("admin", "owner", "agent"), async (req, res) => {
  const query = {};

  if (req.user.role === "agent") {
    query.agent = req.user._id;
  } else if (req.user.role === "owner") {
    const ownedProps = await Property.find({ owner: req.user._id }).select("_id");
    query.property = { $in: ownedProps.map((p) => p._id) };
  }

  const assignments = await Assignment.find(query)
    .populate("property", "title location rent status availability images")
    .populate("agent", "name email phone profileImageUrl")
    .populate("assignedBy", "name email role")
    .sort({ assignedAt: -1 });

  res.status(200).json({ assignments });
});

export default router;
