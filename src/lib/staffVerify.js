// system-access এর কাগজ যাচাই পাতার লেখা
export const PORTAL_LABELS = { mistri: "Mistri", vehicle: "Vehicle owner", engineer: "Engineer" };
export const VERIFY_STATUS = {
  pending: { label: "Waiting", tone: "bg-warning-soft text-warning-foreground" },
  verified: { label: "Verified", tone: "bg-success-soft text-success-foreground" },
  rejected: { label: "Sent back", tone: "bg-danger-soft text-danger-foreground" },
  expired: { label: "Expired", tone: "bg-canvas text-muted" },
};

export const dateText = (value) => (value ? new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—");
export const isPast = (value) => Boolean(value) && new Date(value) <= new Date();
