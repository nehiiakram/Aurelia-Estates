import express from "express";
import mongoose from "mongoose";
import Review from "../models/review.model.js";
import VisitRequest from "../models/visitRequest.model.js";
import Property from "../models/property.model.js";
import { protect, authorize } from "../middleware/auth.middleware.js";

const router = express.Router();

// GET /api/reviews/:propertyId - Get reviews for a property
router.get("/:propertyId", async (req, res) => {
  const { propertyId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(propertyId)) {
    return res.status(400).json({ message: "Invalid property ID." });
  }

  const reviews = await Review.find({ property: propertyId })
    .populate("tenant", "name profileImageUrl")
    .sort({ createdAt: -1 });

  const avgRating =
    reviews.length > 0
      ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1))
      : 0;

  res.status(200).json({ reviews, avgRating, total: reviews.length });
});

// POST /api/reviews - Tenant leaves review after a Completed visit
router.post("/", protect, authorize("tenant"), async (req, res) => {
  const { propertyId, rating, comment } = req.body;

  if (!mongoose.Types.ObjectId.isValid(propertyId)) {
    return res.status(400).json({ message: "Valid propertyId is required." });
  }
  const numRating = Number(rating);
  if (!Number.isFinite(numRating) || numRating < 1 || numRating > 5) {
    return res.status(400).json({ message: "Rating must be between 1 and 5." });
  }
  if (!comment || !comment.trim()) {
    return res.status(400).json({ message: "Review comment is required." });
  }

  const property = await Property.findById(propertyId);
  if (!property) {
    return res.status(404).json({ message: "Property not found." });
  }

  const completedVisit = await VisitRequest.findOne({
    property: propertyId,
    tenant: req.user._id,
    status: "Completed",
  });

  if (!completedVisit) {
    return res.status(403).json({
      message: "You can submit a review only after completing a visit to this property.",
    });
  }

  const review = await Review.findOneAndUpdate(
    { property: propertyId, tenant: req.user._id },
    { rating: numRating, comment: comment.trim() },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  ).populate("tenant", "name profileImageUrl");

  res.status(201).json({ message: "Review saved successfully", review });
});

export default router;
