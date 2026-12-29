// system-access এর ticket পাতার লেখা
export const CATEGORY_LABELS = { payment: "Payment", work: "How to", bug: "Something broken", other: "Other" };
export const ACCOUNT_LABELS = { owner: "Owner", mistri: "Mistri", vehicle: "Vehicle owner", engineer: "Engineer" };
export const STATUS_TONES = { open: "bg-warning-soft text-warning-foreground", replied: "bg-info-soft text-info-foreground", closed: "bg-canvas text-muted" };
export const PLAN_LABELS = { launch: "Launch (all free)", trial: "Free trial", free: "Free", pro: "Pro", business: "Business", "not started": "Not started" };

const HOUR = 60 * 60 * 1000;
// এর বেশি দেরি হলে লাল
const LATE_HOURS = 12;

// "3h waiting", "2d waiting" — কতক্ষণ উত্তরের অপেক্ষায়
export const waitingText = (since) => {
  if (!since) return null;
  const hours = (Date.now() - new Date(since).getTime()) / HOUR;
  const text = hours < 1 ? `${Math.max(1, Math.round(hours * 60))}m waiting` : hours < 48 ? `${Math.round(hours)}h waiting` : `${Math.round(hours / 24)}d waiting`;
  return { text, late: hours >= LATE_HOURS };
};
