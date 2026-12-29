// system-access এর Billing পাতার লেখা
export const PRODUCT_LABELS = { house: "House", market: "Market", engineer: "Engineer", vehicle: "Vehicle", mistri: "Mistri" };
export const PLAN_NAMES = { trial: "Trial", free: "Free", pro: "Pro", business: "Business", extra: "Extra places", launch: "Launch (all free)", "not started": "Not started" };
export const PAYMENT_TONES = {
  completed: "bg-success-soft text-success-foreground",
  pending: "bg-warning-soft text-warning-foreground",
  failed: "bg-danger-soft text-danger-foreground",
  cancelled: "bg-canvas text-muted",
};

export const money = (amount) => `৳${Number(amount ?? 0).toLocaleString("en-IN")}`;
export const dateText = (value) => (value ? new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—");
export const timeText = (value) => (value ? new Date(value).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "—");
// "2026-12" → "Dec"
export const monthName = (key) => new Date(`${key}-15T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" });
