import { toBanglaNumber } from "./toBanglaNumber";

// কত দূর যান — মিস্ত্রির ভাষায়, km ছোট করে
export const RADIUS_OPTIONS = [
  { km: 2, label: "শুধু আশেপাশে", hint: "হেঁটে বা রিকশায় যতদূর" },
  { km: 5, label: "নিজের এলাকা জুড়ে", hint: "বেশিরভাগ মিস্ত্রি এটা বাছেন" },
  { km: 10, label: "আশেপাশের কয়েকটা এলাকা", hint: "বাসে বা বাইকে" },
  { km: 20, label: "প্রায় পুরো শহর", hint: "দূরেও যেতে রাজি" },
];
export const radiusLabel = (km) => RADIUS_OPTIONS.find((option) => option.km === km)?.label ?? "";
export const MAX_AREAS = 5;

// খোঁজার লম্বা নাম থেকে এলাকার নাম — "Mirpur 10, Dhaka, Bangladesh" → "Mirpur 10"
export const areaShortName = (label = "") => label.split(",")[0].trim().slice(0, 60);

export const WEEK_DAYS = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহস্পতি", "শুক্র", "শনি"];

// মিনিট → "সকাল ৮:০০"
export const timeText = (minutes) => {
  if (minutes === null || minutes === undefined) return "";
  const hour = Math.floor(minutes / 60) % 24;
  const minute = String(minutes % 60).padStart(2, "0");
  const part = hour < 5 ? "রাত" : hour < 12 ? "সকাল" : hour < 16 ? "দুপুর" : hour < 18 ? "বিকেল" : hour < 20 ? "সন্ধ্যা" : "রাত";
  return `${part} ${toBanglaNumber(hour % 12 || 12)}:${toBanglaNumber(minute)}`;
};

// ফর্মের "08:00" ↔ মিনিট
export const toInputTime = (minutes) => (minutes === null || minutes === undefined ? "" : `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`);

export const hoursText = (hours) => {
  if (!hours) return "";
  const off = hours.offDays?.length ? ` · বন্ধ: ${hours.offDays.map((day) => WEEK_DAYS[day]).join(", ")}` : "";
  if (hours.allDay) return `২৪ ঘণ্টা${off}`;
  if (hours.from === null || hours.from === undefined) return off.replace(" · ", "");
  return `${timeText(hours.from)} – ${timeText(hours.to)}${off}`;
};

export const workNames = (workTypes = []) => workTypes.map(({ name }) => name).join(", ");

// public পাতার link — নাম ইংরেজিতে থাকলে link এ, নইলে শুধু code
export const mistriSlug = ({ name, code }) => {
  const words = String(name ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return words ? `${words}-${code}` : code;
};
export const mistriPath = (mistri) => `/find-mistri/${mistriSlug(mistri)}`;

// মিস্ত্রির hero ছবি — খোঁজা আর কাজ পোস্টের পাতায়
export const MISTRI_HERO_IMAGE = "/images/workers/Green%20Workforce%20Marketplace%20Banner.png";
export const codeOfSlug = (slug) => (typeof slug === "string" ? slug.split("-").pop() : "");

export const whatsappLink = (phone, text) => `https://wa.me/88${phone}?text=${encodeURIComponent(text)}`;
