import { toBanglaNumber } from "./toBanglaNumber";

// Backend এর booking.model.js এর সাথে মেলে — বদলালে দুই জায়গাতেই
export const BOOKING_KINDS = [
  { value: "house", label: "বাসা বদল" },
  { value: "office", label: "অফিস বদল" },
  { value: "shop", label: "দোকান বদল" },
  { value: "goods", label: "শুধু মাল আনা-নেওয়া" },
  { value: "labour", label: "শুধু লেবার" },
];
export const BOOKING_SLOTS = [
  { value: "morning", label: "সকাল", hint: "৮টা–১২টা" },
  { value: "noon", label: "দুপুর", hint: "১২টা–৩টা" },
  { value: "afternoon", label: "বিকেল", hint: "৩টা–৭টা" },
];
export const BOOKING_SIZES = [
  { value: "few", label: "অল্প কিছু মাল" },
  { value: "room1", label: "১ রুম" },
  { value: "room2", label: "২ রুম" },
  { value: "room3", label: "৩ রুম" },
  { value: "room4", label: "৪+ রুম" },
];

export const labelOf = (list, value) => list.find((item) => item.value === value)?.label ?? value;

export const BOOKING_STATUS = {
  open: { label: "বিড আসছে", tone: "bg-primary-soft text-primary" },
  booked: { label: "বুকিং পাকা", tone: "bg-success-soft text-success-foreground" },
  done: { label: "শেষ", tone: "bg-background text-muted" },
  cancelled: { label: "বাতিল", tone: "bg-danger-soft text-danger-foreground" },
  expired: { label: "মেয়াদ শেষ", tone: "bg-background text-muted" },
};

// "2026-12-05" → "৫ ডিসে, শুক্র"
const MONTHS = ["জানু", "ফেব্রু", "মার্চ", "এপ্রি", "মে", "জুন", "জুলা", "আগ", "সেপ্টে", "অক্টো", "নভে", "ডিসে"];
const DAYS = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহস্পতি", "শুক্র", "শনি"];
export const dayText = (day) => {
  const date = new Date(`${day}T00:00:00+06:00`);
  const local = new Date(date.getTime() + 6 * 3600000);
  return `${toBanglaNumber(local.getUTCDate())} ${MONTHS[local.getUTCMonth()]}, ${DAYS[local.getUTCDay()]}`;
};

// আগামীকাল থেকে ৩০ দিন — বাংলাদেশের তারিখ
export const bookingDays = () => {
  const today = new Date(Date.now() + 6 * 3600000);
  return Array.from({ length: 30 }, (_, index) => new Date(today.getTime() + (index + 1) * 86400000).toISOString().slice(0, 10));
};

// কাজ শুরুর সময় — স্লটের শুরু (বাংলাদেশ); backend এর booking.after.js এর সাথে মেলে
const SLOT_HOUR = { morning: 8, noon: 12, afternoon: 15 };
export const jobStartOf = ({ day, slot }) => new Date(`${day}T${String(SLOT_HOUR[slot] ?? 8).padStart(2, "0")}:00:00+06:00`).getTime();
export const dayStartOf = (day) => new Date(`${day}T00:00:00+06:00`).getTime();
export const HOUR_MS = 60 * 60 * 1000;
// কাজের দিন থেকে ২ দিন পর্যন্ত "আসেনি" জানানো যায়
export const inNoShowWindow = (day, now = Date.now()) => now >= dayStartOf(day) && now <= dayStartOf(day) + 3 * 24 * HOUR_MS;

export const CUSTOMER_CANCEL_REASONS = { date: "তারিখ বদলেছে", other_vehicle: "অন্য গাড়ি পেয়েছি", called_off: "বাসা বদল বাতিল", price: "দাম বেশি মনে হচ্ছে", other: "অন্য কারণ" };
export const VENDOR_CANCEL_REASONS = { breakdown: "গাড়ি নষ্ট", no_driver: "চালক নেই", wrong_price: "ভুল দাম দিয়েছিলাম", sick: "অসুস্থ", other: "অন্য কারণ" };

export const floorText = ({ floor, hasLift }) => `${floor === 0 ? "নিচতলা" : `${toBanglaNumber(floor)} তলা`}${hasLift ? " · লিফট আছে" : floor > 0 ? " · লিফট নেই" : ""}`;
