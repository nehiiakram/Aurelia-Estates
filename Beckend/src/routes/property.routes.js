import express from "express";
import mongoose from "mongoose";
import Property from "../models/property.model.js";
import Inquiry from "../models/inquiry.model.js";
import VisitRequest from "../models/visitRequest.model.js";
import Assignment from "../models/assignment.model.js";
import Review from "../models/review.model.js";
import { protect, optionalAuth, authorize } from "../middleware/auth.middleware.js";
import { deleteFile } from "../../services/storage.service.js";

const router = express.Router();

const VALID_TYPES = new Set([
  "Apartment",
  "House",
  "Villa",
  "Studio",
  "Townhouse",
  "Penthouse",
  "Commercial",
]);

function validateNumericFields({ rent, bedrooms, bathrooms, area }) {
  const numRent = Number(rent);
  const numBedrooms = Number(bedrooms);
  const numBathrooms = Number(bathrooms);
  const numArea = Number(area);

  if (!Number.isFinite(numRent) || numRent <= 0) {
    return "Rent must be a valid positive number.";
  }
  if (!Number.isFinite(numBedrooms) || numBedrooms < 0) {
    return "Bedrooms must be a valid non-negative number.";
  }
  if (!Number.isFinite(numBathrooms) || numBathrooms < 0) {
    return "Bathrooms must be a valid non-negative number.";
  }
  if (!Number.isFinite(numArea) || numArea <= 0) {
    return "Area must be a valid positive number.";
  }
  return null;
}

function validateImageKitImages(images) {
  if (!Array.isArray(images) || images.length === 0) {
    return "At least one property photo uploaded via ImageKit is required.";
  }
  for (const img of images) {
    if (!img || typeof img.url !== "string" || typeof img.fileId !== "string" || !img.url.trim() || !img.fileId.trim()) {
      return "All property images must be valid ImageKit uploads with url and fileId.";
    }
  }
  return null;
}

// GET /api/properties - Public browse/filter (STRICTLY Approved + Available)
router.get("/", async (req, res) => {
  const {
    search,
    location,
    minRent,
    maxRent,
    propertyType,
    bedrooms,
    bathrooms,
    sort = "newest",
    page = 1,
    limit = 12,
  } = req.query;

  const query = {
    status: "Approved",
    availability: "Available",
  };

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), "i");
    query.$or = [{ title: regex }, { location: regex }, { description: regex }];
  }

  if (location && location.trim()) {
    query.location = { $regex: location.trim(), $options: "i" };
  }

  if (propertyType && propertyType !== "All" && VALID_TYPES.has(propertyType)) {
    query.propertyType = propertyType;
  }

  if (minRent || maxRent) {
    query.rent = {};
    if (minRent && !Number.isNaN(Number(minRent))) query.rent.$gte = Number(minRent);
    if (maxRent && !Number.isNaN(Number(maxRent))) query.rent.$lte = Number(maxRent);
  }

  if (bedrooms !== undefined && bedrooms !== "" && bedrooms !== "All") {
    const b = Number(bedrooms);
    if (!Number.isNaN(b)) {
      query.bedrooms = b >= 4 ? { $gte: 4 } : b;
    }
  }

  if (bathrooms !== undefined && bathrooms !== "" && bathrooms !== "All") {
    const ba = Number(bathrooms);
    if (!Number.isNaN(ba)) {
      query.bathrooms = { $gte: ba };
    }
  }

  let sortOption = { createdAt: -1 };
  if (sort === "rent_asc") sortOption = { rent: 1 };
  if (sort === "rent_desc") sortOption = { rent: -1 };

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [properties, total] = await Promise.all([
    Property.find(query)
      .populate("owner", "name email phone profileImageUrl")
      .populate("assignedAgent", "name email phone profileImageUrl")
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum),
    Property.countDocuments(query),
  ]);

  res.status(200).json({
    properties,
    total,
    page: pageNum,
    totalPages: Math.max(1, Math.ceil(total / limitNum)),
  });
});

// GET /api/properties/manage - Role-scoped listings for Owner, Agent, Admin
router.get("/manage", protect, authorize("owner", "agent", "admin"), async (req, res) => {
  const { status, availability, search } = req.query;
  const query = {};

  if (req.user.role === "owner") {
    query.owner = req.user._id;
  } else if (req.user.role === "agent") {
    query.assignedAgent = req.user._id;
  }

  if (status && ["Pending", "Approved", "Rejected"].includes(status)) {
    query.status = status;
  }
  if (availability && ["Available", "Rented", "Unavailable"].includes(availability)) {
    query.availability = availability;
  }
  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), "i");
    query.$or = [{ title: regex }, { location: regex }];
  }

  const properties = await Property.find(query)
    .populate("owner", "name email phone profileImageUrl")
    .populate("assignedAgent", "name email phone profileImageUrl")
    .sort({ createdAt: -1 });

  res.status(200).json({ properties });
});

// GET /api/properties/:id - Property details
router.get("/:id", optionalAuth, async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid property ID." });
  }

  const property = await Property.findById(id)
    .populate("owner", "name email phone profileImageUrl")
    .populate("assignedAgent", "name email phone profileImageUrl");

  if (!property) {
    return res.status(404).json({ message: "Property not found." });
  }

  const isPubliclyVisible = property.status === "Approved" && property.availability === "Available";
  if (!isPubliclyVisible) {
    if (!req.user) {
      return res.status(403).json({ message: "This listing is not publicly available." });
    }
    const uid = req.user._id.toString();
    const isAdmin = req.user.role === "admin";
    const isOwner = property.owner?._id?.toString() === uid;
    const isAgent = property.assignedAgent?._id?.toString() === uid;

    let isLinkedTenant = false;
    if (req.user.role === "tenant" && property.status === "Approved") {
      const hasActivity = await VisitRequest.exists({ property: id, tenant: uid }) ||
        await Inquiry.exists({ property: id, tenant: uid });
      isLinkedTenant = Boolean(hasActivity);
    }

    if (!isAdmin && !isOwner && !isAgent && !isLinkedTenant) {
      return res.status(403).json({ message: "You do not have permission to view this listing." });
    }
  }

  res.status(200).json({ property });
});

// POST /api/properties - Create listing (Owner only)
router.post("/", protect, authorize("owner"), async (req, res) => {
  const {
    title,
    description,
    propertyType,
    rent,
    location,
    coordinates,
    bedrooms,
    bathrooms,
    area,
    amenities = [],
    images = [],
  } = req.body;

  if (!title || !description || !propertyType || !location) {
    return res.status(400).json({ message: "Title, description, propertyType, and location are required." });
  }

  if (!VALID_TYPES.has(propertyType)) {
    return res.status(400).json({ message: "Invalid property type." });
  }

  const numError = validateNumericFields({ rent, bedrooms, bathrooms, area });
  if (numError) {
    return res.status(400).json({ message: numError });
  }

  const imgError = validateImageKitImages(images);
  if (imgError) {
    return res.status(400).json({ message: imgError });
  }

  const cleanAmenities = Array.isArray(amenities)
    ? amenities.map((a) => String(a).trim()).filter(Boolean)
    : [];

  const property = await Property.create({
    title: title.trim(),
    description: description.trim(),
    propertyType,
    rent: Number(rent),
    location: location.trim(),
    coordinates:
      coordinates && typeof coordinates.lat === "number" && typeof coordinates.lng === "number"
        ? { lat: coordinates.lat, lng: coordinates.lng }
        : { lat: null, lng: null },
    bedrooms: Number(bedrooms),
    bathrooms: Number(bathrooms),
    area: Number(area),
    amenities: cleanAmenities,
    images: images.map((i) => ({ url: i.url.trim(), fileId: i.fileId.trim() })),
    owner: req.user._id,
    status: "Pending", // Always Pending until Admin approves
    availability: "Available",
  });

  const populated = await Property.findById(property._id)
    .populate("owner", "name email phone profileImageUrl")
    .populate("assignedAgent", "name email phone profileImageUrl");

  res.status(201).json({
    message: "Property listing submitted for Admin approval",
    property: populated,
  });
});

// PUT /api/properties/:id - Edit own listing (Owner only)
router.put("/:id", protect, authorize("owner"), async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid property ID." });
  }

  const property = await Property.findById(id);
  if (!property) {
    return res.status(404).json({ message: "Property not found." });
  }

  if (property.owner.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "You can only edit your own property listings." });
  }

  const {
    title,
    description,
    propertyType,
    rent,
    location,
    coordinates,
    bedrooms,
    bathrooms,
    area,
    amenities,
    images,
    resubmit,
  } = req.body;

  const numError = validateNumericFields({
    rent: rent ?? property.rent,
    bedrooms: bedrooms ?? property.bedrooms,
    bathrooms: bathrooms ?? property.bathrooms,
    area: area ?? property.area,
  });
  if (numError) {
    return res.status(400).json({ message: numError });
  }

  if (propertyType !== undefined && !VALID_TYPES.has(propertyType)) {
    return res.status(400).json({ message: "Invalid property type." });
  }

  if (images !== undefined) {
    const imgError = validateImageKitImages(images);
    if (imgError) {
      return res.status(400).json({ message: imgError });
    }
    const newFileIds = new Set(images.map((i) => i.fileId));
    const removedImages = property.images.filter((oldImg) => !newFileIds.has(oldImg.fileId));
    await Promise.all(removedImages.map((img) => deleteFile(img.fileId)));
    property.images = images.map((i) => ({ url: i.url.trim(), fileId: i.fileId.trim() }));
  }

  if (title !== undefined) property.title = title.trim();
  if (description !== undefined) property.description = description.trim();
  if (propertyType !== undefined) property.propertyType = propertyType;
  if (rent !== undefined) property.rent = Number(rent);
  if (location !== undefined) property.location = location.trim();
  if (coordinates !== undefined) property.coordinates = coordinates;
  if (bedrooms !== undefined) property.bedrooms = Number(bedrooms);
  if (bathrooms !== undefined) property.bathrooms = Number(bathrooms);
  if (area !== undefined) property.area = Number(area);
  if (amenities !== undefined && Array.isArray(amenities)) {
    property.amenities = amenities.map((a) => String(a).trim()).filter(Boolean);
  }

  // Owners cannot self-approve; editing a Rejected listing or requesting resubmit puts it back to Pending
  if (resubmit || property.status === "Rejected") {
    property.status = "Pending";
    property.rejectionReason = "";
  }

  await property.save();

  const updated = await Property.findById(property._id)
    .populate("owner", "name email phone profileImageUrl")
    .populate("assignedAgent", "name email phone profileImageUrl");

  res.status(200).json({
    message: "Property updated successfully",
    property: updated,
  });
});

// DELETE /api/properties/:id - Delete listing (Owner of listing or Admin)
router.delete("/:id", protect, authorize("owner", "admin"), async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid property ID." });
  }

  const property = await Property.findById(id);
  if (!property) {
    return res.status(404).json({ message: "Property not found." });
  }

  if (req.user.role === "owner" && property.owner.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "You can only delete your own property listings." });
  }

  await Promise.all([
    ...property.images.map((img) => deleteFile(img.fileId)),
    Inquiry.deleteMany({ property: id }),
    VisitRequest.deleteMany({ property: id }),
    Assignment.deleteMany({ property: id }),
    Review.deleteMany({ property: id }),
    Property.findByIdAndDelete(id),
  ]);

  res.status(200).json({ message: "Property listing and associated records deleted successfully" });
});

// PATCH /api/properties/:id/review - Approve or reject listing (Admin ONLY)
router.patch("/:id/review", protect, authorize("admin"), async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid property ID." });
  }

  const { status, rejectionReason = "" } = req.body;
  if (!["Approved", "Rejected"].includes(status)) {
    return res.status(400).json({ message: "Status must be either 'Approved' or 'Rejected'." });
  }

  const property = await Property.findById(id);
  if (!property) {
    return res.status(404).json({ message: "Property not found." });
  }

  property.status = status;
  property.rejectionReason = status === "Rejected" ? rejectionReason.trim() : "";
  await property.save();

  const updated = await Property.findById(id)
    .populate("owner", "name email phone profileImageUrl")
    .populate("assignedAgent", "name email phone profileImageUrl");

  res.status(200).json({
    message: `Property ${status.toLowerCase()} successfully`,
    property: updated,
  });
});

// PATCH /api/properties/:id/availability - Update availability (Owner of listing or Admin)
router.patch("/:id/availability", protect, authorize("owner", "admin"), async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid property ID." });
  }

  const { availability } = req.body;
  if (!["Available", "Rented", "Unavailable"].includes(availability)) {
    return res.status(400).json({ message: "Availability must be 'Available', 'Rented', or 'Unavailable'." });
  }

  const property = await Property.findById(id);
  if (!property) {
    return res.status(404).json({ message: "Property not found." });
  }

  if (req.user.role === "owner" && property.owner.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "You can only update availability for your own properties." });
  }

  property.availability = availability;
  await property.save();

  const updated = await Property.findById(id)
    .populate("owner", "name email phone profileImageUrl")
    .populate("assignedAgent", "name email phone profileImageUrl");

  res.status(200).json({
    message: `Property availability marked as ${availability}`,
    property: updated,
  });
});

export default router;
