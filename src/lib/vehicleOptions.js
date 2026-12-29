import { toBanglaNumber } from "./toBanglaNumber";

// Backend এর vehicle.model.js এর সাথে মেলে — বদলালে দুই জায়গাতেই
export const VEHICLE_TYPES = [
  { key: "van", name: "ভ্যান / রিকশা ভ্যান", short: "ভ্যান" },
  { key: "pickup_small", name: "পিকআপ (১ টন)", short: "পিকআপ ১ টন" },
  { key: "pickup_big", name: "পিকআপ (২–৩ টন)", short: "পিকআপ ২–৩ টন" },
  { key: "covered_van", name: "কাভার্ড ভ্যান", short: "কাভার্ড ভ্যান" },
  { key: "truck_small", name: "ছোট ট্রাক", short: "ছোট ট্রাক" },
  { key: "truck_big", name: "বড় ট্রাক", short: "বড় ট্রাক" },
];

export const VEHICLE_SERVICES = [
  { key: "house", name: "বাসা বদল" },
  { key: "office", name: "অফিস বদল" },
  { key: "goods", name: "মালামাল আনা-নেওয়া" },
  { key: "shop", name: "দোকানের মাল" },
  { key: "labour", name: "মালামাল তোলা-নামানোর লোক" },
  { key: "packing", name: "প্যাকিং ও খোলা-লাগানো" },
];

// কত দূর থেকে মাল তুলতে যান — ০ মানে পুরো জেলা
export const REACH_OPTIONS = [
  { km: 5, label: "শুধু আশেপাশে", hint: "৫ কিমি" },
  { km: 10, label: "কয়েকটা এলাকা", hint: "১০ কিমি" },
  { km: 20, label: "শহর জুড়ে", hint: "২০ কিমি" },
  { km: 0, label: "পুরো জেলা", hint: "জেলার যেকোনো জায়গা" },
];

export const DESTINATION_MODES = [
  { value: "own", label: "শুধু আমার জেলাগুলোতে" },
  { value: "some", label: "আরও কিছু জেলায়" },
  { value: "all", label: "সারা দেশে" },
];

// গাড়ির সংখ্যার শেষ সীমা (সিস্টেম রক্ষায়) — package এ Free ১টা কাজ পায়, Pro/Business সীমাহীন
export const LIMITS = { individual: { districts: 3, vehicles: 200 }, company: { districts: 64, garages: 20, vehicles: 200 } };

export const typeName = (key) => VEHICLE_TYPES.find((type) => type.key === key)?.name ?? key;
export const serviceName = (key) => VEHICLE_SERVICES.find((service) => service.key === key)?.name ?? key;
export const reachText = (km) => (km === 0 ? "পুরো জেলা" : `${toBanglaNumber(km)} কিমি পর্যন্ত`);

// "পিকআপ ১ টন ×২, বড় ট্রাক"
export const vehicleTypesText = (vehicles = []) => {
  const counts = new Map();
  vehicles.filter(({ status }) => status !== "repair").forEach(({ type }) => counts.set(type, (counts.get(type) ?? 0) + 1));
  return [...counts].map(([key, count]) => `${VEHICLE_TYPES.find((type) => type.key === key)?.short ?? key}${count > 1 ? ` ×${toBanglaNumber(count)}` : ""}`).join(", ");
};

// public পাতার link — নাম ইংরেজিতে থাকলে link এ, নইলে শুধু code
export const vehicleSlug = ({ name, code }) => {
  const words = String(name ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return words ? `${words}-${code}` : code;
};
export const vehiclePath = (owner) => `/find-vehicle/${vehicleSlug(owner)}`;

// পিকআপ ও ট্রাকের hero ছবি — খোঁজা আর বুকিং পাতায়
export const VEHICLE_HERO_IMAGE = "/images/findvichle/vichles.png";
