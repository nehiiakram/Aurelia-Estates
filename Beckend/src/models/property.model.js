import mongoose from "mongoose";

const propertyImageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    fileId: { type: String, required: true },
  },
  { _id: false }
);

const propertySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Property title is required"],
      trim: true,
      maxlength: [140, "Title cannot exceed 140 characters"],
    },
    description: {
      type: String,
      required: [true, "Property description is required"],
      trim: true,
    },
    propertyType: {
      type: String,
      required: [true, "Property type is required"],
      enum: ["Apartment", "House", "Villa", "Studio", "Townhouse", "Penthouse", "Commercial"],
    },
    rent: {
      type: Number,
      required: [true, "Monthly rent is required"],
      min: [1, "Rent must be greater than 0"],
    },
    location: {
      type: String,
      required: [true, "Location is required"],
      trim: true,
    },
    coordinates: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null },
    },
    bedrooms: {
      type: Number,
      required: [true, "Bedrooms count is required"],
      min: [0, "Bedrooms cannot be negative"],
    },
    bathrooms: {
      type: Number,
      required: [true, "Bathrooms count is required"],
      min: [0, "Bathrooms cannot be negative"],
    },
    area: {
      type: Number,
      required: [true, "Area in sq ft is required"],
      min: [1, "Area must be positive"],
    },
    amenities: {
      type: [String],
      default: [],
    },
    images: {
      type: [propertyImageSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "At least one uploaded ImageKit property photo is required",
      },
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    assignedAgent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
    },
    rejectionReason: {
      type: String,
      default: "",
    },
    availability: {
      type: String,
      enum: ["Available", "Rented", "Unavailable"],
      default: "Available",
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

propertySchema.index({ status: 1, availability: 1, rent: 1, propertyType: 1 });
propertySchema.index({ location: "text", title: "text", description: "text" });

const Property = mongoose.models.Property || mongoose.model("Property", propertySchema);
export default Property;
