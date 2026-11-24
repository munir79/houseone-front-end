import { createProviderPublicApi, readJson } from "@/lib/publicProvider";
import { PUBLIC_ENGINEER, PUBLIC_ENGINEERS, PUBLIC_FEEDBACK } from "@/utils/url";

// ইঞ্জিনিয়ার ও নির্মাণ খোঁজা — login ছাড়া; Server পাতা অল্পক্ষণ মনে রাখে
export const ENGINEER_SEARCH_KEYS = ["type", "district", "verified"];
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
