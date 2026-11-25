// প্রকল্প পোস্ট — কী চান (এটা থেকে কাদের কাছে যাবে), কবে শুরু, আন্দাজি বাজেট, অবস্থা
export const BUILD_NEEDS = [
  { value: "new_building", label: "নতুন বাড়ি বানানো", hint: "ঠিকাদার, আর্কিটেক্ট, ইঞ্জিনিয়ার" },
  { value: "extension", label: "তলা বাড়ানো", hint: "ঠিকাদার, ইঞ্জিনিয়ার" },
  { value: "renovation", label: "সংস্কার / মেরামত", hint: "ঠিকাদার, Interior" },
  { value: "design", label: "নকশা ও পাশ করানো", hint: "আর্কিটেক্ট, ইঞ্জিনিয়ার" },
  { value: "interior", label: "Interior / সাজসজ্জা", hint: "Interior" },
  { value: "joint_venture", label: "জমি দিয়ে যৌথ উদ্যোগ", hint: "ডেভেলপার — ফ্ল্যাট ভাগাভাগি" },
];

export const START_WHEN = [
  { value: "soon", label: "১ মাসের মধ্যে" },
  { value: "months3", label: "৩ মাসের মধ্যে" },
  { value: "months6", label: "৬ মাসের মধ্যে" },
  { value: "planning", label: "এখনো ভাবছি" },
];

export const BUDGETS = [
  { value: "", label: "বলতে চাই না" },
  { value: "lakh10", label: "১০ লাখের মধ্যে" },
  { value: "lakh50", label: "১০–৫০ লাখ" },
  { value: "crore1", label: "৫০ লাখ – ১ কোটি" },
  { value: "crore5", label: "১–৫ কোটি" },
  { value: "crore5plus", label: "৫ কোটির বেশি" },
];

export const MAX_CONTACTS = 5;
export const MAX_RESPONSES = 10;
export const MAX_PICKED_PROJECTS = 3;

export const labelOf = (list, value) => list.find((item) => item.value === value)?.label ?? "";

export const BUILD_STATUS = {
  open: { label: "সাড়া আসছে", tone: "bg-primary-soft text-primary" },
  hired: { label: "কাজ দিয়েছেন", tone: "bg-success-soft text-success-foreground" },
  closed: { label: "বন্ধ", tone: "bg-background text-muted" },
  expired: { label: "মেয়াদ শেষ", tone: "bg-background text-muted" },
};

export const buildPath = (code) => `/booking/build/${code}`;
