export function formatCurrency(amount) {
  const num = Number(amount) || 0;
  return `Rs. ${num.toLocaleString("en-PK")}`;
}

export function formatDate(dateInput) {
  if (!dateInput) return "—";
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function getDashboardPathByRole(role) {
  switch (role) {
    case "admin":
      return "/admin";
    case "owner":
      return "/owner";
    case "agent":
      return "/agent";
    case "tenant":
      return "/tenant";
    default:
      return "/properties";
  }
}

export const PROPERTY_TYPES = [
  "Apartment",
  "House",
  "Villa",
  "Studio",
  "Townhouse",
  "Penthouse",
  "Commercial",
];

export const COMMON_AMENITIES = [
  "24/7 Security",
  "Covered Parking",
  "High-Speed Fiber",
  "Backup Generator",
  "Central A/C",
  "Swimming Pool",
  "Fitness Center",
  "Balcony / Terrace",
  "Furnished",
  "Elevator",
  "Servant Quarter",
  "Pet Friendly",
];
