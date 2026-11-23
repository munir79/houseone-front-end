"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import LocationSearch from "@/components/toLet/LocationSearch";
import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import Select from "@/components/ui/Select";
import { cn } from "@/lib/cn";
import { DISTRICT_OPTIONS } from "@/lib/districts";
import { VEHICLE_TYPES } from "@/lib/vehicleOptions";

// শেষবার যেখান থেকে মাল তোলার কথা খুঁজেছেন — আবার এলে কাছেরগুলো আগে
export const VEHICLE_PLACE_KEY = "houseone_vehicle_place";
const EMPTY_PLACE = { label: "", lat: null, lng: null };

const rememberPlace = (place) => {
  try {
    if (place.lat) localStorage.setItem(VEHICLE_PLACE_KEY, JSON.stringify({ label: place.label.slice(0, 80), lat: place.lat, lng: place.lng, district: place.district ?? "" }));
    else localStorage.removeItem(VEHICLE_PLACE_KEY);
  } catch {
    // private window — মনে রাখা ছাড়াই চলে
  }
};

// কী গাড়ি, কোথা থেকে তুলবেন, কোথায় নেবেন — জায়গা না দিলে সারা দেশ
const VehicleSearch = () => {
  const router = useRouter();
  const params = useSearchParams();
  const lat = Number(params.get("lat"));
  const lng = Number(params.get("lng"));
  const [type, setType] = useState(params.get("type") ?? "");
  const [to, setTo] = useState(params.get("to") ?? "");
  const [place, setPlace] = useState(lat && lng ? { label: params.get("place") ?? "", lat, lng, district: params.get("district") ?? "" } : EMPTY_PLACE);
  const [filters, setFilters] = useState({ covered: params.get("covered") === "1", labour: params.get("labour") === "1", rating: params.get("rating") === "4", verified: params.get("verified") === "1" });

  const queryOf = (nextType, nextPlace) => {
    const query = new URLSearchParams();
    if (nextPlace.lat) {
      query.set("lat", String(nextPlace.lat));
      query.set("lng", String(nextPlace.lng));
      query.set("place", nextPlace.label.slice(0, 80));
      if (nextPlace.district) query.set("district", nextPlace.district);
    }
    if (nextType) query.set("type", nextType);
    if (to) query.set("to", to);
    if (filters.covered) query.set("covered", "1");
    if (filters.labour) query.set("labour", "1");
    if (filters.rating) query.set("rating", "4");
    if (filters.verified) query.set("verified", "1");
    // জায়গা ইচ্ছে করে মুছলে — আগের জায়গায় আর ফেরত যায় না
    if (!nextPlace.lat) query.set("all", "1");
    return `/find-vehicle?${query.toString()}#results`;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const chosen = place.lat ? place : EMPTY_PLACE;
    rememberPlace(chosen);
    router.push(queryOf(type, chosen));
  };

  const clearPlace = () => {
    setPlace(EMPTY_PLACE);
    rememberPlace(EMPTY_PLACE);
    router.push(queryOf(type, EMPTY_PLACE));
  };

  const toggle = (key) => (e) => setFilters((prev) => ({ ...prev, [key]: e.target.checked }));

  return (
    <div className="flex flex-col gap-3">
      <form
        data-vehicle-search
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-3 rounded-2xl border border-sidebar-foreground/25 bg-sidebar-foreground/10 p-4 shadow-card backdrop-blur-md [&_label]:text-sidebar-foreground"
      >
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,1fr)_auto] lg:items-end">
          <Select id="vehicleType" label="কী গাড়ি লাগবে" options={[{ value: "", label: "যেকোনো গাড়ি" }, ...VEHICLE_TYPES.map(({ key, name }) => ({ value: key, label: name }))]} value={type} onChange={(e) => setType(e.target.value)} />
          <div className="relative">
            <LocationSearch id="vehicleFrom" label="কোথা থেকে তুলবেন" value={place} onChange={setPlace} />
            {place.lat && (
              <button type="button" data-clear-place onClick={clearPlace} aria-label="জায়গা মুছুন" className="absolute top-0 right-0 flex items-center gap-1 text-xs font-semibold text-sidebar-foreground/90 hover:text-sidebar-foreground">
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                মুছুন
              </button>
            )}
          </div>
          <Select id="vehicleTo" label="কোথায় নেবেন (অন্য জেলা হলে)" options={[{ value: "", label: "একই জেলায় / বলব না" }, ...DISTRICT_OPTIONS]} value={to} onChange={(e) => setTo(e.target.value)} />
          <Button type="submit" size="lg" className="w-full lg:w-auto">
            <Search className="h-4 w-4" aria-hidden="true" />
            খুঁজুন
          </Button>
        </div>
        <div className="flex flex-wrap gap-x-5">
          <Checkbox id="filterCovered" label="কাভার্ড" checked={filters.covered} onChange={toggle("covered")} />
          <Checkbox id="filterLabour" label="মাল তোলার লোক আছে" checked={filters.labour} onChange={toggle("labour")} />
          <Checkbox id="filterRating" label="রেটিং ৪+" checked={filters.rating} onChange={toggle("rating")} />
          <Checkbox id="filterVerified" label="যাচাই করা" checked={filters.verified} onChange={toggle("verified")} />
        </div>
      </form>

      <nav data-popular-vehicle aria-label="গাড়ির ধরন" className="flex flex-wrap gap-2">
        {VEHICLE_TYPES.map(({ key, short }) => (
          <Link
            key={key}
            href={queryOf(key === type ? "" : key, place)}
            aria-current={key === type ? "true" : undefined}
            className={cn(
              "inline-flex min-h-10 items-center rounded-full border px-3.5 text-sm font-semibold backdrop-blur-md transition-colors md:min-h-9",
              key === type ? "border-sidebar-accent bg-sidebar-accent text-sidebar" : "border-sidebar-foreground/30 bg-sidebar-foreground/10 text-sidebar-foreground hover:bg-sidebar-foreground/20"
            )}
          >
            {short}
          </Link>
        ))}
      </nav>
    </div>
  );
};

export default VehicleSearch;
