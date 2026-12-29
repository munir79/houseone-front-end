// প্রকল্প পোস্ট — কী চান (এটা থেকে কাদের কাছে যাবে), কবে শুরু, আন্দাজি বাজেট, অবস্থা
// কোন কাজ কোন ধরনের প্রতিষ্ঠান করেন — backend এর BUILD_NEEDS.types এর সাথে মিলিয়ে ("Send request" এ শুধু তাঁর কাজ)
export const NEED_TYPES = { new_building: ["contractor", "architect", "engineer"], extension: ["contractor", "engineer"], renovation: ["contractor", "interior"], design: ["architect", "engineer"], interior: ["interior"], joint_venture: ["developer"] };
export const BUILD_NEEDS = [
  { value: "new_building", label: "নতুন বাড়ি বানানো", labelEn: "New building", hint: "ঠিকাদার, আর্কিটেক্ট, ইঞ্জিনিয়ার" },
  { value: "extension", label: "তলা বাড়ানো", labelEn: "Floor extension", hint: "ঠিকাদার, ইঞ্জিনিয়ার" },
  { value: "renovation", label: "সংস্কার / মেরামত", labelEn: "Renovation / repair", hint: "ঠিকাদার, Interior" },
  { value: "design", label: "নকশা ও পাশ করানো", labelEn: "Design & approval", hint: "আর্কিটেক্ট, ইঞ্জিনিয়ার" },
  { value: "interior", label: "Interior / সাজসজ্জা", labelEn: "Interior design", hint: "Interior" },
  { value: "joint_venture", label: "জমি দিয়ে যৌথ উদ্যোগ", labelEn: "Joint venture (land)", hint: "ডেভেলপার — ফ্ল্যাট ভাগাভাগি" },
];

export const START_WHEN = [
  { value: "soon", label: "১ মাসের মধ্যে", labelEn: "Within 1 month" },
  { value: "months3", label: "৩ মাসের মধ্যে", labelEn: "Within 3 months" },
  { value: "months6", label: "৬ মাসের মধ্যে", labelEn: "Within 6 months" },
  { value: "planning", label: "এখনো ভাবছি", labelEn: "Still planning" },
];

export const BUDGETS = [
  { value: "", label: "বলতে চাই না", labelEn: "Not shared" },
  { value: "lakh10", label: "১০ লাখের মধ্যে", labelEn: "Up to 10 lakh" },
  { value: "lakh50", label: "১০–৫০ লাখ", labelEn: "10–50 lakh" },
  { value: "crore1", label: "৫০ লাখ – ১ কোটি", labelEn: "50 lakh – 1 crore" },
  { value: "crore5", label: "১–৫ কোটি", labelEn: "1–5 crore" },
  { value: "crore5plus", label: "৫ কোটির বেশি", labelEn: "Over 5 crore" },
];

export const MAX_CONTACTS = 5;
// একটা পোস্টে সর্বোচ্চ ১৫ জন সাড়া — ভরে গেলে নিজে থেকে বন্ধ
export const MAX_RESPONSES = 15;
export const MAX_PICKED_PROJECTS = 3;

export const labelOf = (list, value) => list.find((item) => item.value === value)?.label ?? "";
// ইঞ্জিনিয়ারের portal English এ
export const labelOfEn = (list, value) => list.find((item) => item.value === value)?.labelEn ?? "";

export const BUILD_STATUS = {
  open: { label: "সাড়া আসছে", tone: "bg-primary-soft text-primary" },
  hired: { label: "কাজ দিয়েছেন", tone: "bg-success-soft text-success-foreground" },
  closed: { label: "বন্ধ", tone: "bg-background text-muted" },
  expired: { label: "মেয়াদ শেষ", tone: "bg-background text-muted" },
};

export const buildPath = (code) => `/booking/build/${code}`;
