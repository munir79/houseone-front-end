import { getToken } from "./authStorage";
import { visitorId } from "./listingOptions";
import { PUBLIC_SALE } from "@/utils/url";

// কেনা-বেচার public পাতা — Login ছাড়াই, তাই RTK Query নয়; Server পাতা এক মিনিট মনে রাখে
const REVALIDATE_SECONDS = 60;
const SEARCH_KEYS = ["kind", "type", "district", "area", "min", "max", "beds", "sort", "lat", "lng", "km", "place", "after"];

// URL এর খোঁজা থেকে শুধু চেনা ঘরগুলো
export const saleQuery = (params) => {
  const query = new URLSearchParams();
  SEARCH_KEYS.forEach((key) => {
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

export const fetchSales = async (query, { fresh = false } = {}) =>
  readJson(await fetch(`${PUBLIC_SALE}${query ? `?${query}` : ""}`, fresh ? { cache: "no-store" } : { next: { revalidate: REVALIDATE_SECONDS } }));

// না পাওয়া গেলে null — পাতা 404; সবসময় তাজা, বিক্রি হয়ে গেলে সাথে সাথে দেখায়
export const fetchSale = async (code) => {
  const response = await fetch(`${PUBLIC_SALE}/${encodeURIComponent(code)}`, { cache: "no-store" });
  if (response.status === 404) return null;
  return readJson(response);
};

// login থাকলে Token যায় — মালিক নিজে দেখলে গোনা হয় না
const viewerHeaders = () => {
  const headers = { "Content-Type": "application/json" };
  const id = visitorId();
  const token = getToken();
  if (id) headers["X-Visitor-Id"] = id;
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
};

export const trackSaleView = (code) => fetch(`${PUBLIC_SALE}/${code}/hit`, { method: "POST", headers: viewerHeaders(), body: "{}", keepalive: true }).catch(() => null);
export const revealSaleContact = async (code) => readJson(await fetch(`${PUBLIC_SALE}/${code}/contact`, { method: "POST", headers: viewerHeaders(), body: "{}" }));
export const reportSale = async (code, body) => readJson(await fetch(`${PUBLIC_SALE}/${code}/report`, { method: "POST", headers: viewerHeaders(), body: JSON.stringify(body) }));
