import { CalendarCheck, Heart, Search } from "lucide-react";

export const TENANT_NAV = [
  { to: "/tenant", label: "My Inquiries & Visits", icon: CalendarCheck, end: true },
  { to: "/tenant/saved", label: "Saved Properties", icon: Heart },
  { to: "/properties", label: "Browse Listings", icon: Search },
];
