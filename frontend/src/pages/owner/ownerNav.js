import { Building2, PlusCircle, MessageSquare } from "lucide-react";

export const OWNER_NAV = [
  { to: "/owner", label: "My Properties", icon: Building2, end: true },
  { to: "/owner/properties/new", label: "Add Listing", icon: PlusCircle },
  { to: "/owner/requests", label: "Inquiries & Visits", icon: MessageSquare },
];
