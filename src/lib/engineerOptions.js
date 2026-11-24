import { toBanglaNumber } from "@/lib/toBanglaNumber";

// ইঞ্জিনিয়ার ও নির্মাণ — কাজের ধরন, প্রকল্পের ধরন, package; নামে সবসময় "আর্কিটেক্ট"
export const ENGINEER_TYPES = [
  { key: "developer", name: "ডেভেলপার", hint: "জমি দিয়ে যৌথভাবে বাড়ি — ফ্ল্যাট ভাগাভাগি" },
  { key: "contractor", name: "ঠিকাদার", hint: "বাড়ি বানানো, তলা বাড়ানো, সংস্কার" },
  { key: "architect", name: "আর্কিটেক্ট", hint: "বাড়ির নকশা ও পাশ করানো" },
  { key: "engineer", name: "ইঞ্জিনিয়ার", hint: "কাঠামোর হিসাব ও তদারকি" },
  { key: "interior", name: "Interior", hint: "ভেতরের সাজসজ্জা" },
];
export const engineerTypeName = (key) => ENGINEER_TYPES.find((type) => type.key === key)?.name ?? key;

export const PROJECT_KINDS = [
  { value: "new_building", label: "নতুন বাড়ি" },
  { value: "extension", label: "তলা বাড়ানো" },
  { value: "renovation", label: "সংস্কার" },
  { value: "design", label: "নকশা ও অনুমোদন" },
  { value: "interior", label: "Interior" },
  { value: "joint_venture", label: "যৌথ উদ্যোগ (ডেভেলপার)" },
];
export const PROJECT_USES = [
  { value: "home", label: "আবাসিক" },
  { value: "commercial", label: "বাণিজ্যিক" },
  { value: "mixed", label: "আবাসিক ও বাণিজ্যিক" },
];

// বিশেষ মাল — বাছাই সহজ করতে কিছু চেনা নাম; নিজেও লেখা যায়
export const MATERIAL_SUGGESTIONS = ["৬০ গ্রেড রড", "রেডিমিক্স কংক্রিট", "পাইল ফাউন্ডেশন", "অটো ব্রিক", "থাই অ্যালুমিনিয়াম", "টাইলস", "ওয়াটারপ্রুফিং", "ফায়ার সেফটি", "সোলার প্যানেল", "লিফট", "জেনারেটর", "গ্লাস ফাসাড"];

export const MAX_PROJECT_PHOTOS = 10;
export const MAX_FEATURED = 3;
export const PLAN_NAMES = { free: "শুরু", plus: "বাড়তি", pro: "প্রো", unlimited: "আনলিমিটেড" };

export const engineerSlug = ({ name, code }) => {
  const words = String(name ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return words ? `${words}-${code}` : code;
};
export const engineerPath = (profile) => `/find-engineer/${engineerSlug(profile)}`;
export const projectPath = (profile, project) => `${engineerPath(profile)}/${project.code}`;

export const areaText = ({ allDistricts, districts = [] }) => (allDistricts ? "সারা দেশে" : districts.join(", "));
export const typesText = (types = []) => types.map((type) => (typeof type === "string" ? engineerTypeName(type) : type.name)).join(" · ");

// "২.৫ কোটি", "৮০ লাখ", "১,৫০০/বর্গফুট"
export const costText = ({ amount, per }) => {
  if (amount === null || amount === undefined) return "";
  if (per === "sqft") return `৳${toBanglaNumber(amount.toLocaleString("en-IN"))}/বর্গফুট`;
  if (amount >= 10000000) return `৳${toBanglaNumber(Number((amount / 10000000).toFixed(2)))} কোটি`;
  if (amount >= 100000) return `৳${toBanglaNumber(Number((amount / 100000).toFixed(1)))} লাখ`;
  return `৳${toBanglaNumber(amount.toLocaleString("en-IN"))}`;
};

// ভিডিও — YouTube হলে ছোট embed; Facebook হলে plugin
export const videoEmbedUrl = (video) => {
  if (!video?.provider) return "";
  if (video.provider === "youtube") return `https://www.youtube-nocookie.com/embed/${video.id}`;
  return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(video.url)}&show_text=false`;
};
