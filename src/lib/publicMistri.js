import { createProviderPublicApi, readJson } from "@/lib/publicProvider";
import { PUBLIC_MISTRI, PUBLIC_MISTRIS } from "@/utils/url";

// মিস্ত্রি খোঁজা — login ছাড়া; Server পাতা অল্পক্ষণ মনে রাখে
export const MISTRI_SEARCH_KEYS = ["work", "lat", "lng", "place", "rating", "verified", "open", "sort"];
export const mistriPublicApi = createProviderPublicApi({ listUrl: PUBLIC_MISTRIS, oneUrl: PUBLIC_MISTRI, keys: MISTRI_SEARCH_KEYS });

export const mistriQuery = mistriPublicApi.queryOf;
export const fetchMistris = mistriPublicApi.fetchList;
export const fetchMistri = mistriPublicApi.fetchOne;
export const revealMistri = mistriPublicApi.reveal;
export const fetchWorkTypes = async () => readJson(await fetch(`${PUBLIC_MISTRIS}/work-types`, { next: { revalidate: 60 } }));
