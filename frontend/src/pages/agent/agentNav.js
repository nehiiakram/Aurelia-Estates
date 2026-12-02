import { Building2, MessageSquare, CalendarCheck } from "lucide-react";

export const AGENT_NAV = [
  { to: "/agent", label: "Assigned Properties", icon: Building2, end: true },
  { to: "/agent/inquiries", label: "Manage Inquiries", icon: MessageSquare },
  { to: "/agent/visits", label: "Visit Requests", icon: CalendarCheck },
];
