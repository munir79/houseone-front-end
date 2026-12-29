"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import LocationSearch from "@/components/toLet/LocationSearch";
import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import { DISTRICT_OPTIONS } from "@/lib/districts";
import { SALE_KM, SALE_PRICE_RANGES, SALE_TYPES } from "@/lib/saleOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

const TYPE_OPTIONS = [{ value: "", label: "সব ধরন" }, ...SALE_TYPES.map(({ value, labelBn }) => ({ value, label: labelBn }))];
const KM_OPTIONS = SALE_KM.map((km) => ({ value: String(km), label: `${toBanglaNumber(km)} কিমির মধ্যে` }));

const placeFrom = (params) => {
  const lat = Number(params.get("lat"));
  const lng = Number(params.get("lng"));
  return params.get("lat") && Number.isFinite(lat) && Number.isFinite(lng) ? { label: params.get("place") || "নির্বাচিত লোকেশন", lat, lng } : { label: "", lat: null, lng: null };
};
const priceFrom = (params) => (params.get("min") || params.get("max") ? `${params.get("min") ?? ""}-${params.get("max") ?? ""}` : "");

// কেনা-বেচার hero — বিক্রি/কিনতে চাই আলাদা tab, তারপর জায়গা, ধরন, জেলা, দাম
const SaleSearch = ({ kind }) => {
  const router = useRouter();
  const params = useSearchParams();
  const [place, setPlace] = useState(() => placeFrom(params));
  const [values, setValues] = useState(() => ({ type: params.get("type") ?? "", district: params.get("district") ?? "", price: priceFrom(params), km: params.get("km") ?? "10" }));
  const change = (field) => (event) => setValues((prev) => ({ ...prev, [field]: event.target.value }));

  const handleSubmit = (event) => {
    event.preventDefault();
    const next = new URLSearchParams();
    if (kind === "buy") next.set("kind", "buy");
    // রুম আর সাজানো নিচের সারি থেকে — সেগুলো থাকে
    ["beds", "sort"].forEach((key) => params.get(key) && next.set(key, params.get(key)));
    if (values.type) next.set("type", values.type);
    const [min, max] = values.price.split("-");
    if (min) next.set("min", min);
    if (max) next.set("max", max);
    // জায়গা বাছলে কাছের আগে, জেলা লাগে না
    if (place.lat) {
      next.set("lat", String(place.lat));
      next.set("lng", String(place.lng));
      next.set("place", place.label);
      next.set("km", values.km);
      next.delete("sort");
    } else if (values.district) {
      next.set("district", values.district);
    }
    const query = next.toString();
    router.push(query ? `/buy-sell?${query}#results` : "/buy-sell#results");
  };

  return (
    <form
      data-sale-search
      onSubmit={handleSubmit}
      className="grid grid-cols-2 gap-3 rounded-2xl border border-sidebar-foreground/25 bg-sidebar-foreground/10 p-4 shadow-card backdrop-blur-md lg:grid-cols-6 lg:items-end [&_label]:text-sidebar-foreground"
    >
      <div className="col-span-2">
        <LocationSearch id="salePlaceSearch" label="এলাকা বা জায়গা" value={place} onChange={setPlace} />
      </div>
      {place.lat ? (
        <Select id="saleKm" label="দূরত্ব" options={KM_OPTIONS} value={values.km} onChange={change("km")} />
      ) : (
        <Select id="saleDistrict" label="জেলা" options={[{ value: "", label: "সব জেলা" }, ...DISTRICT_OPTIONS]} value={values.district} onChange={change("district")} />
      )}
      <Select id="saleType" label="ধরন" options={TYPE_OPTIONS} value={values.type} onChange={change("type")} />
      <Select id="salePriceRange" label={kind === "buy" ? "বাজেট" : "দাম"} options={SALE_PRICE_RANGES} value={values.price} onChange={change("price")} />
      <Button type="submit" size="lg" className="self-end">
        <Search className="h-4 w-4" aria-hidden="true" />
        খুঁজুন
      </Button>
    </form>
  );
};

export default SaleSearch;
