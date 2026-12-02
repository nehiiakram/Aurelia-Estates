import express from "express";
import User from "../models/user.model.js";
import Property from "../models/property.model.js";
import Inquiry from "../models/inquiry.model.js";
import VisitRequest from "../models/visitRequest.model.js";
import Assignment from "../models/assignment.model.js";
import { protect, authorize } from "../middleware/auth.middleware.js";

const router = express.Router();

// GET /api/stats/admin - Admin platform statistics
router.get("/admin", protect, authorize("admin"), async (req, res) => {
  const [
    totalUsers,
    activeUsers,
    usersByRoleAgg,
    totalProperties,
    propsByStatusAgg,
    propsByAvailabilityAgg,
    propsByTypeAgg,
    totalInquiries,
    inquiriesByStatusAgg,
    totalVisits,
    visitsByStatusAgg,
    totalAssignments,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ isActive: true }),
    User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]),
    Property.countDocuments(),
    Property.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Property.aggregate([{ $group: { _id: "$availability", count: { $sum: 1 } } }]),
    Property.aggregate([{ $group: { _id: "$propertyType", count: { $sum: 1 } } }]),
    Inquiry.countDocuments(),
    Inquiry.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    VisitRequest.countDocuments(),
    VisitRequest.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Assignment.countDocuments(),
  ]);

  const toMap = (arr) => arr.reduce((acc, cur) => ({ ...acc, [cur._id]: cur.count }), {});

  res.status(200).json({
    users: {
      total: totalUsers,
      active: activeUsers,
      suspended: totalUsers - activeUsers,
      byRole: toMap(usersByRoleAgg),
    },
    properties: {
      total: totalProperties,
      byStatus: toMap(propsByStatusAgg),
      byAvailability: toMap(propsByAvailabilityAgg),
      byType: toMap(propsByTypeAgg),
    },
    inquiries: {
      total: totalInquiries,
      byStatus: toMap(inquiriesByStatusAgg),
    },
    visits: {
      total: totalVisits,
      byStatus: toMap(visitsByStatusAgg),
    },
    assignments: totalAssignments,
  });
});

// GET /api/stats/dashboard - Role-specific summary metrics
router.get("/dashboard", protect, async (req, res) => {
  const role = req.user.role;

  if (role === "owner") {
    const ownedProps = await Property.find({ owner: req.user._id }).select("_id status availability");
    const propIds = ownedProps.map((p) => p._id);
    const [inquiriesCount, visitsCount, pendingVisits] = await Promise.all([
      Inquiry.countDocuments({ property: { $in: propIds } }),
      VisitRequest.countDocuments({ property: { $in: propIds } }),
      VisitRequest.countDocuments({ property: { $in: propIds }, status: "Pending" }),
    ]);

    return res.status(200).json({
      totalProperties: ownedProps.length,
      approvedProperties: ownedProps.filter((p) => p.status === "Approved").length,
      pendingProperties: ownedProps.filter((p) => p.status === "Pending").length,
      rentedProperties: ownedProps.filter((p) => p.availability === "Rented").length,
      inquiriesCount,
      visitsCount,
      pendingVisits,
    });
  }

  if (role === "agent") {
    const assignedProps = await Property.find({ assignedAgent: req.user._id }).select("_id availability");
    const propIds = assignedProps.map((p) => p._id);
    const [newInquiries, totalInquiries, pendingVisits, confirmedVisits, totalVisits] = await Promise.all([
      Inquiry.countDocuments({ property: { $in: propIds }, status: "New" }),
      Inquiry.countDocuments({ property: { $in: propIds } }),
      VisitRequest.countDocuments({ property: { $in: propIds }, status: "Pending" }),
      VisitRequest.countDocuments({ property: { $in: propIds }, status: "Confirmed" }),
      VisitRequest.countDocuments({ property: { $in: propIds } }),
    ]);

    return res.status(200).json({
      assignedProperties: assignedProps.length,
      availableAssigned: assignedProps.filter((p) => p.availability === "Available").length,
      newInquiries,
      totalInquiries,
      pendingVisits,
      confirmedVisits,
      totalVisits,
    });
  }

  if (role === "tenant") {
    const [myInquiries, myVisits, pendingVisits, confirmedVisits, completedVisits] = await Promise.all([
      Inquiry.countDocuments({ tenant: req.user._id }),
      VisitRequest.countDocuments({ tenant: req.user._id }),
      VisitRequest.countDocuments({ tenant: req.user._id, status: "Pending" }),
      VisitRequest.countDocuments({ tenant: req.user._id, status: "Confirmed" }),
      VisitRequest.countDocuments({ tenant: req.user._id, status: "Completed" }),
    ]);

    return res.status(200).json({
      myInquiries,
      myVisits,
      pendingVisits,
      confirmedVisits,
      completedVisits,
      savedCount: req.user.savedProperties?.length || 0,
    });
  }

  return res.status(200).json({});
});

export default router;
