import { BarChart3, Users, Building2, Activity } from "lucide-react";

export const ADMIN_NAV = [
  { to: "/admin", label: "Overview & Stats", icon: BarChart3, end: true },
  { to: "/admin/users", label: "Manage Users", icon: Users },
  { to: "/admin/listings", label: "Review Listings", icon: Building2 },
  { to: "/admin/activity", label: "Inquiries & Visits", icon: Activity },
];
