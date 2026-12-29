import { getDeviceId } from "@/lib/device";
import { isOwnCode } from "@/lib/ownProfile";
import { createProviderPublicApi, readJson } from "@/lib/publicProvider";
import { PUBLIC_ENGINEER, PUBLIC_ENGINEERS, PUBLIC_FEEDBACK } from "@/utils/url";

// ইঞ্জিনিয়ার ও নির্মাণ খোঁজা — login ছাড়া; Server পাতা অল্পক্ষণ মনে রাখে
// q — নাম; kind — প্রতিষ্ঠান/একক; available — এখন কাজ নিচ্ছেন; rated — রেটিং আছে
export const ENGINEER_SEARCH_KEYS = ["type", "district", "q", "verified", "kind", "available", "rated", "sort"];
export const engineerPublicApi = createProviderPublicApi({ listUrl: PUBLIC_ENGINEERS, oneUrl: PUBLIC_ENGINEER, keys: ENGINEER_SEARCH_KEYS });

// একটা প্রকল্পের পাতা — না পেলে null
export const fetchEngineerProject = async (code, project) => {
  const response = await fetch(`${PUBLIC_ENGINEER(code)}/projects/${project}`, { next: { revalidate: 120 } });
  if (response.status === 404) return null;
  return readJson(response);
};

// গ্রাহকের মতামত — WhatsApp link থেকে
export const fetchFeedbackRequest = async (token) => readJson(await fetch(PUBLIC_FEEDBACK(token), { cache: "no-store" }));
export const sendFeedback = async (token, body) => readJson(await fetch(PUBLIC_FEEDBACK(token), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }));

// প্রোফাইলের আরও প্রকল্প — "আরও দেখুন"; সেরা কাজ আগে, তারপর নতুন
export const fetchEngineerProjects = async (code, page) => readJson(await fetch(`${PUBLIC_ENGINEER(code)}/projects?page=${page}`));

// প্রকল্পের পাতা দেখা — দিনে একবার; নিজের পাতা হলে গোনা নয়
export const recordProjectView = (code, project) =>
  fetch(`${PUBLIC_ENGINEER(code)}/projects/${project}/view`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ device: getDeviceId(), self: isOwnCode(code) }) }).catch(() => null);

// প্রতিষ্ঠানের পুরো দল — না পেলে null
export const fetchEngineerTeam = async (code) => {
  const response = await fetch(`${PUBLIC_ENGINEER(code)}/team`, { next: { revalidate: 120 } });
  if (response.status === 404) return null;
  return readJson(response);
};

// তুলনা — ?c=code1,code2; লুকানো বা না পাওয়া কেউ থাকলে বাদ
export const fetchEngineerCompare = async (codes) => readJson(await fetch(`${PUBLIC_ENGINEERS}/compare?c=${encodeURIComponent(codes)}`, { next: { revalidate: 60 } }));
