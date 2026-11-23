import { PUBLIC_MISTRI, PUBLIC_MISTRIS } from "@/utils/url";

// মিস্ত্রি খোঁজা — login ছাড়া, তাই RTK Query নয়; Server পাতা অল্পক্ষণ মনে রাখে
const SEARCH_REVALIDATE = 30;
const PROFILE_REVALIDATE = 120;
export const MISTRI_SEARCH_KEYS = ["work", "lat", "lng", "place", "rating", "verified", "open"];

export const mistriQuery = (params) => {
  const query = new URLSearchParams();
  MISTRI_SEARCH_KEYS.forEach((key) => {
    const value = typeof params.get === "function" ? params.get(key) : params[key];
    if (typeof value === "string" && value) query.set(key, value);
  });
  return query.toString();
};

const readJson = async (response) => {
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(body?.message || "Request failed");
    error.status = response.status;
    throw error;
  }
  return body.data;
};

// fresh — Browser থেকে "আরও দেখুন"
export const fetchMistris = async (query, { fresh = false } = {}) =>
  readJson(await fetch(`${PUBLIC_MISTRIS}${query ? `?${query}` : ""}`, fresh ? { cache: "no-store" } : { next: { revalidate: SEARCH_REVALIDATE } }));

export const fetchWorkTypes = async () => readJson(await fetch(`${PUBLIC_MISTRIS}/work-types`, { next: { revalidate: 60 } }));

// না পাওয়া গেলে null — পাতা 404 দেখায়
export const fetchMistri = async (code) => {
  const response = await fetch(PUBLIC_MISTRI(code), { next: { revalidate: PROFILE_REVALIDATE } });
  if (response.status === 404) return null;
  return readJson(response);
};

export const revealMistri = async (code, via) =>
  readJson(await fetch(`${PUBLIC_MISTRI(code)}/contact`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ via }) }));
