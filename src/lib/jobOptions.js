import { dayText } from "@/lib/bookingOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

// মিস্ত্রির কাজ পোস্ট — কবে লাগবে, মিস্ত্রি কবে আসতে পারবেন, অবস্থা
export const JOB_WHEN = [
  { value: "today", label: "আজই", hint: "জরুরি" },
  { value: "tomorrow", label: "কাল" },
  { value: "week", label: "এই সপ্তাহে", hint: "৭ দিনের মধ্যে" },
  { value: "date", label: "নির্দিষ্ট দিন" },
];

export const COME_WHEN = [
  { value: "today", label: "আজই আসতে পারি" },
  { value: "tomorrow", label: "কাল আসতে পারি" },
  { value: "week", label: "এই সপ্তাহে" },
];

export const MAX_CONTACTS = 3;
export const MAX_RESPONSES = 8;

export const JOB_STATUS = {
  open: { label: "সাড়া আসছে", tone: "bg-primary-soft text-primary" },
  hired: { label: "কাজ দিয়েছেন", tone: "bg-success-soft text-success-foreground" },
  closed: { label: "বন্ধ", tone: "bg-background text-muted" },
  expired: { label: "মেয়াদ শেষ", tone: "bg-background text-muted" },
};

export const RESPONSE_STATUS = {
  active: { label: "অপেক্ষায়", tone: "bg-primary-soft text-primary" },
  hired: { label: "কাজ পেয়েছেন", tone: "bg-success-soft text-success-foreground" },
  passed: { label: "অন্যজন পেয়েছেন", tone: "bg-background text-muted" },
  withdrawn: { label: "তুলে নিয়েছেন", tone: "bg-background text-muted" },
};

// "আজই", "কাল", "এই সপ্তাহে (৩০ নভে পর্যন্ত)", "৫ ডিসে, শুক্র"
export const whenText = ({ when, day }) => {
  if (when === "today") return "আজই";
  if (when === "tomorrow") return "কাল";
  if (when === "week") return `এই সপ্তাহে (${dayText(day)} পর্যন্ত)`;
  return dayText(day);
};

export const comeText = (value) => COME_WHEN.find((item) => item.value === value)?.label ?? value;
export const kmText = (meters) => (meters === null || meters === undefined ? "" : `${toBanglaNumber((meters / 1000).toFixed(1))} কিমি দূরে`);

// মিস্ত্রি পোস্টের ঠিকানা — গ্রাহকের দিক
export const jobPath = (code) => `/booking/mistri/${code}`;
