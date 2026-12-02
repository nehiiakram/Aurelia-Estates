import mongoose from "mongoose";

const visitRequestSchema = new mongoose.Schema(
  {
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      required: true,
    },
    tenant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    preferredDate: {
      type: Date,
      required: [true, "Preferred visit date is required"],
    },
    preferredTime: {
      type: String,
      required: [true, "Preferred visit time is required"],
      trim: true,
    },
    message: {
      type: String,
      trim: true,
      default: "",
    },
    status: {
      type: String,
      enum: ["Pending", "Confirmed", "Rescheduled", "Rejected", "Cancelled", "Completed"],
      default: "Pending",
    },
    rescheduledDate: {
      type: Date,
      default: null,
    },
    rescheduledTime: {
      type: String,
      trim: true,
      default: "",
    },
    internalNotes: {
      type: String,
      trim: true,
      default: "",
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

visitRequestSchema.index({ property: 1, tenant: 1, status: 1 });

const VisitRequest = mongoose.models.VisitRequest || mongoose.model("VisitRequest", visitRequestSchema);
export default VisitRequest;
