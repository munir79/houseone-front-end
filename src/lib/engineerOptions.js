import { toBanglaNumber } from "@/lib/toBanglaNumber";

// ইঞ্জিনিয়ার ও নির্মাণ — কাজের ধরন, প্রকল্পের ধরন, package; নামে সবসময় "আর্কিটেক্ট"
export const ENGINEER_TYPES = [
  { key: "developer", name: "ডেভেলপার", nameEn: "Developer", hint: "জমি দিয়ে যৌথভাবে বাড়ি — ফ্ল্যাট ভাগাভাগি", hintEn: "Joint venture on the owner's land — flats shared" },
  { key: "contractor", name: "ঠিকাদার", nameEn: "Contractor", hint: "বাড়ি বানানো, তলা বাড়ানো, সংস্কার", hintEn: "Building, floor extension, renovation" },
  { key: "architect", name: "আর্কিটেক্ট", nameEn: "Architect", hint: "বাড়ির নকশা ও পাশ করানো", hintEn: "Building design and plan approval" },
  { key: "engineer", name: "ইঞ্জিনিয়ার", nameEn: "Engineer", hint: "কাঠামোর হিসাব ও তদারকি", hintEn: "Structural design and supervision" },
  { key: "interior", name: "Interior", nameEn: "Interior", hint: "ভেতরের সাজসজ্জা", hintEn: "Interior design and fit-out" },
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

// ইঞ্জিনিয়ারের portal (English) — একই value, English নাম
export const PROJECT_KINDS_EN = [
  { value: "new_building", label: "New building" },
  { value: "extension", label: "Floor extension" },
  { value: "renovation", label: "Renovation" },
  { value: "design", label: "Design & approval" },
  { value: "interior", label: "Interior" },
  { value: "joint_venture", label: "Joint venture (developer)" },
];
export const PROJECT_USES_EN = [
  { value: "home", label: "Residential" },
  { value: "commercial", label: "Commercial" },
  { value: "mixed", label: "Mixed use" },
];
export const projectKindEn = (value) => PROJECT_KINDS_EN.find((kind) => kind.value === value)?.label ?? value;
export const MATERIAL_SUGGESTIONS_EN = ["60 grade rod", "Ready-mix concrete", "Pile foundation", "Auto brick", "Thai aluminium", "Tiles", "Waterproofing", "Fire safety", "Solar panel", "Lift", "Generator", "Glass facade"];

export const MAX_PROJECT_PHOTOS = 10;
export const MAX_FEATURED = 3;
export const PLAN_NAMES = { free: "শুরু", plus: "বাড়তি", pro: "প্রো", unlimited: "আনলিমিটেড" };
export const PLAN_NAMES_EN = { free: "Free", plus: "Plus", pro: "Pro", unlimited: "Unlimited" };
// premium — backend এর PREMIUM_PLANS এর সাথে মিলিয়ে (launch package plus ও)
export const PREMIUM_PLANS = ["plus", "pro", "unlimited"];
// Company brochure — Business এর সুবিধা, Trial (plus) এ চেখে দেখা যায়; backend এর BROCHURE_PLANS এর সাথে মিলিয়ে
export const BROCHURE_PLANS = ["plus", "unlimited"];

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

// portal এর English লেখা
export const areaTextEn = ({ allDistricts, districts = [] }) => (allDistricts ? "All of Bangladesh" : districts.join(", "));
export const typesTextEn = (types = []) => types.map((type) => ENGINEER_TYPES.find(({ key }) => key === (typeof type === "string" ? type : type.key))?.nameEn ?? type).join(" · ");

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
