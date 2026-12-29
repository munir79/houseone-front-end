import { createProviderPublicApi, readJson } from "@/lib/publicProvider";
import { PUBLIC_VEHICLE, PUBLIC_VEHICLES } from "@/utils/url";

// গাড়ি খোঁজা — login ছাড়া; Server পাতা অল্পক্ষণ মনে রাখে
export const VEHICLE_SEARCH_KEYS = ["type", "lat", "lng", "place", "district", "to", "covered", "labour", "rating", "verified", "sort"];
export const vehiclePublicApi = createProviderPublicApi({ listUrl: PUBLIC_VEHICLES, oneUrl: PUBLIC_VEHICLE, keys: VEHICLE_SEARCH_KEYS });

export const fetchVehicleOptions = async () => readJson(await fetch(`${PUBLIC_VEHICLES}/options`, { next: { revalidate: 3600 } }));
