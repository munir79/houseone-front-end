// কেনা-বেচা — ধরন, মাপ, লেখা; dashboard English, public পাতা বাংলা
export const SALE_KINDS = [
  { value: "sell", label: "Sell", labelBn: "বিক্রি হচ্ছে" },
  { value: "buy", label: "Want to buy", labelBn: "কিনতে চাই" },
];
export const SALE_TYPES = [
  { value: "land", label: "Land / plot", labelBn: "জমি / প্লট", product: "house" },
  { value: "flat", label: "Flat / apartment", labelBn: "ফ্ল্যাট", product: "house" },
  { value: "building", label: "Full building", labelBn: "পুরো বাড়ি", product: "house" },
  { value: "shop", label: "Shop / commercial", labelBn: "দোকান / কমার্শিয়াল", product: "market" },
];
export const LAND_UNITS = [
  { value: "katha", label: "Katha", labelBn: "কাঠা" },
  { value: "shatak", label: "Shatak", labelBn: "শতক" },
  { value: "decimal", label: "Decimal", labelBn: "ডেসিমেল" },
];
export const SALE_STATUS = {
  active: { label: "Active", tone: "success" },
  expired: { label: "Expired", tone: "warning" },
  sold: { label: "Sold", tone: "info" },
  // Grihox সরিয়েছে — রিপোর্ট বা দলের সিদ্ধান্তে; মালিক আবার চালু করতে পারেন না
  removed: { label: "Removed by Grihox", tone: "danger" },
};
export const labelOfSale = (list, value, lang = "en") => {
  const item = list.find((entry) => entry.value === value);
  return item ? (lang === "bn" ? item.labelBn : item.label) : "";
};
export const salePath = (code) => `/buy-sell/${code}`;

// ============================================================
// public পাতা (বাংলা)
// ============================================================
export const SALE_REPORT_REASONS = [
  { value: "sold", label: "বিক্রি হয়ে গেছে, এখনো দেখাচ্ছে" },
  { value: "wrong", label: "ভুল তথ্য বা ছবি" },
  { value: "fraud", label: "প্রতারণা বা দালাল" },
  { value: "other", label: "অন্য কিছু" },
];
export const SALE_PRICE_RANGES = [
  { value: "", label: "যেকোনো দাম" },
  { value: "-2000000", label: "২০ লাখের নিচে" },
  { value: "2000000-5000000", label: "২০–৫০ লাখ" },
  { value: "5000000-10000000", label: "৫০ লাখ–১ কোটি" },
  { value: "10000000-20000000", label: "১–২ কোটি" },
  { value: "20000000-50000000", label: "২–৫ কোটি" },
  { value: "50000000-", label: "৫ কোটির বেশি" },
];
export const SALE_SORTS = [
  { value: "new", label: "নতুন আগে" },
  { value: "price_low", label: "কম দাম আগে" },
  { value: "price_high", label: "বেশি দাম আগে" },
];
export const SALE_BEDS = [1, 2, 3, 4, 5].map((beds) => ({ value: String(beds), label: beds === 5 ? "৫+ রুম" : `${"১২৩৪"[beds - 1]} রুম` }));
export const SALE_KM = [2, 5, 10, 25];

const bn = (value) => String(value).replace(/\d/g, (digit) => "০১২৩৪৫৬৭৮৯"[digit]);
const trim = (value) => String(Number(value.toFixed(2)));
// ৳৯৫ লাখ, ৳২.৫ কোটি — জমি-বাড়ির দাম মানুষ এভাবেই বলে
export const priceShortBn = (amount) => {
  if (!amount) return null;
  if (amount >= 10000000) return `৳${bn(trim(amount / 10000000))} কোটি`;
  if (amount >= 100000) return `৳${bn(trim(amount / 100000))} লাখ`;
  return `৳${bn(Number(amount).toLocaleString("en-IN"))}`;
};
export const salePriceText = (post) => {
  const short = priceShortBn(post.price);
  if (post.kind === "buy") return short ? `বাজেট ${short} পর্যন্ত` : "বাজেট আলোচনা সাপেক্ষে";
  return short ?? "দাম আলোচনা সাপেক্ষে";
};
export const floorTextBn = (floor) => (floor === null || floor === undefined ? null : floor === 0 ? "নিচতলা" : floor < 0 ? `বেসমেন্ট ${bn(-floor)}` : `${bn(floor)} তলা`);
// card আর পাতার ছোট তথ্য — ধরন অনুযায়ী
export const saleFacts = (post) =>
  [
    post.landSize ? `${bn(post.landSize)} ${labelOfSale(LAND_UNITS, post.landUnit, "bn")}` : null,
    post.sqft ? `${bn(post.sqft)} sqft` : null,
    post.beds ? `${bn(post.beds)} রুম` : null,
    post.baths ? `${bn(post.baths)} বাথ` : null,
    post.type === "building" && post.floors ? `${bn(post.floors)} তলা বাড়ি` : null,
    post.type !== "building" ? floorTextBn(post.floor) : null,
  ].filter(Boolean);
export const salePlaceText = (post) => [post.areaName, post.district].filter(Boolean).join(", ");
export const saleShareText = (post) => `${post.kind === "buy" ? "কিনতে চাই" : "বিক্রি হচ্ছে"}: ${post.title} · ${salePriceText(post)} · ${salePlaceText(post)}`;
export const saleContactMessage = (post, url) => `আসসালামু আলাইকুম, Grihox-এ আপনার "${post.title}" পোস্টটি দেখলাম। ${post.kind === "buy" ? "আমার কাছে এরকম সম্পত্তি আছে।" : "এটা কি এখনো বিক্রি হয়নি?"}\n${url}`;
