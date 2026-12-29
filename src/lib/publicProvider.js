import { isOwnCode } from "@/lib/ownProfile";
import { getDeviceId } from "@/lib/device";

// সেবাদাতার public খোঁজা আর পাতা — মিস্ত্রি, গাড়িওয়ালা; login ছাড়া, তাই RTK Query নয়
const SEARCH_REVALIDATE = 30;
const PROFILE_REVALIDATE = 120;

export const readJson = async (response) => {
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(body?.message || "Request failed");
    error.status = response.status;
    throw error;
  }
  return body.data;
};

// listUrl — "…/public/mistri"; oneUrl(code) — "…/public/mistri/abc123"; keys — খোঁজার কোন ঘরগুলো link এ যায়
export const createProviderPublicApi = ({ listUrl, oneUrl, keys }) => {
  const queryOf = (params) => {
    const query = new URLSearchParams();
    keys.forEach((key) => {
      const value = typeof params.get === "function" ? params.get(key) : params[key];
      if (typeof value === "string" && value) query.set(key, value);
    });
    return query.toString();
  };

  // browser থেকে — এই browser এর চিহ্ন সাথে যায়
  const post = async (code, path, body) =>
    readJson(await fetch(`${oneUrl(code)}/${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, device: getDeviceId() }) }));

  return {
    keys,
    queryOf,
    // fresh — Browser থেকে "আরও দেখুন"
    fetchList: async (query, { fresh = false } = {}) => readJson(await fetch(`${listUrl}${query ? `?${query}` : ""}`, fresh ? { cache: "no-store" } : { next: { revalidate: SEARCH_REVALIDATE } })),
    // না পাওয়া গেলে null — পাতা 404 দেখায়
    fetchOne: async (code) => {
      const response = await fetch(oneUrl(code), { next: { revalidate: PROFILE_REVALIDATE } });
      if (response.status === 404) return null;
      return readJson(response);
    },
    // source — কোথা থেকে (profile, project, search, compare, team); project — প্রকল্পের code; নিজের পাতা হলে self
    reveal: (code, via, { source = "profile", project = null } = {}) => post(code, "contact", { via, source, ...(project ? { project } : {}), self: isOwnCode(code) }),
    recordView: (code) => post(code, "view", { self: isOwnCode(code) }),
    sendReview: (code, review) => post(code, "reviews", review),
    sendReport: (code, report) => post(code, "report", report),
    fetchReviewStatus: async (code) => readJson(await fetch(`${oneUrl(code)}/review-status?device=${getDeviceId()}`, { cache: "no-store" })),
    fetchReviews: async (code, cursor) => readJson(await fetch(`${oneUrl(code)}/reviews${cursor ? `?cursor=${cursor}` : ""}`, { cache: "no-store" })),
  };
};
