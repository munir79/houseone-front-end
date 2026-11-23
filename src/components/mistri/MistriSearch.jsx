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

// শেষবার যে এলাকায় খুঁজেছেন — আবার এলে কাছেরগুলো আগে
export const LAST_PLACE_KEY = "houseone_mistri_place";
const POPULAR = 6;
const EMPTY_PLACE = { label: "", lat: null, lng: null };

const rememberPlace = (place) => {
  try {
    if (place.lat) localStorage.setItem(LAST_PLACE_KEY, JSON.stringify({ label: place.label.slice(0, 80), lat: place.lat, lng: place.lng }));
    else localStorage.removeItem(LAST_PLACE_KEY);
  } catch {
    // private window — মনে রাখা ছাড়াই চলে
  }
};

// কাজ আর এলাকা — এলাকা না দিলে সারা দেশ, দিলে কাছের আগে
const MistriSearch = ({ workTypes }) => {
  const router = useRouter();
  const params = useSearchParams();
  const lat = Number(params.get("lat"));
  const lng = Number(params.get("lng"));
  const [work, setWork] = useState(params.get("work") ?? "");
  const [place, setPlace] = useState(lat && lng ? { label: params.get("place") ?? "", lat, lng } : EMPTY_PLACE);
  const [filters, setFilters] = useState({ rating: params.get("rating") === "4", verified: params.get("verified") === "1", open: params.get("open") === "1" });

  const queryOf = (nextWork, nextPlace) => {
    const query = new URLSearchParams();
    if (nextPlace.lat) {
      query.set("lat", String(nextPlace.lat));
      query.set("lng", String(nextPlace.lng));
      query.set("place", nextPlace.label.slice(0, 80));
    }
    if (nextWork) query.set("work", nextWork);
    if (filters.rating) query.set("rating", "4");
    if (filters.verified) query.set("verified", "1");
    if (filters.open) query.set("open", "1");
    // এলাকা ইচ্ছে করে মুছলে — আগের এলাকায় আর ফেরত যায় না
    if (!nextPlace.lat) query.set("all", "1");
    return `/find-mistri?${query.toString()}`;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // লিখে তালিকা থেকে না বাছলে — সারা দেশে খোঁজে
    const chosen = place.lat ? place : EMPTY_PLACE;
    rememberPlace(chosen);
    router.push(queryOf(work, chosen));
  };

  const clearPlace = () => {
    setPlace(EMPTY_PLACE);
    rememberPlace(EMPTY_PLACE);
    router.push(queryOf(work, EMPTY_PLACE));
  };

  const toggle = (key) => (e) => setFilters((prev) => ({ ...prev, [key]: e.target.checked }));
  const popular = workTypes.slice(0, POPULAR);

  return (
    <div className="flex flex-col gap-3">
      <form
        data-mistri-search
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-3 rounded-2xl border border-sidebar-foreground/25 bg-sidebar-foreground/10 p-4 shadow-card backdrop-blur-md [&_label]:text-sidebar-foreground"
      >
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto] md:items-end">
          <Select id="mistriWork" label="কী কাজ" options={[{ value: "", label: "সব কাজ" }, ...workTypes.map(({ _id, name }) => ({ value: _id, label: name }))]} value={work} onChange={(e) => setWork(e.target.value)} />
          <div className="relative">
            <LocationSearch id="mistriWhere" label="কোথায় (না দিলে সারা দেশ)" value={place} onChange={setPlace} />
            {place.lat && (
              <button type="button" data-clear-place onClick={clearPlace} aria-label="এলাকা মুছুন" className="absolute top-0 right-0 flex items-center gap-1 text-xs font-semibold text-sidebar-foreground/90 hover:text-sidebar-foreground">
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                মুছুন
              </button>
            )}
          </div>
          <Button type="submit" size="lg" className="w-full md:w-auto">
            <Search className="h-4 w-4" aria-hidden="true" />
            খুঁজুন
          </Button>
        </div>
        <div className="flex flex-wrap gap-x-5">
          <Checkbox id="filterRating" label="রেটিং ৪+" checked={filters.rating} onChange={toggle("rating")} />
          <Checkbox id="filterVerified" label="যাচাই করা" checked={filters.verified} onChange={toggle("verified")} />
          <Checkbox id="filterOpen" label="এখন খোলা" checked={filters.open} onChange={toggle("open")} />
        </div>
      </form>

      {popular.length > 0 && (
        <nav data-popular-work aria-label="জনপ্রিয় কাজ" className="flex flex-wrap gap-2">
          {popular.map(({ _id, name }) => (
            <Link
              key={_id}
              href={queryOf(_id === work ? "" : _id, place)}
              aria-current={_id === work ? "true" : undefined}
              className={cn(
                "inline-flex min-h-10 items-center rounded-full border px-3.5 text-sm font-semibold backdrop-blur-md transition-colors md:min-h-9",
                _id === work ? "border-sidebar-accent bg-sidebar-accent text-sidebar" : "border-sidebar-foreground/30 bg-sidebar-foreground/10 text-sidebar-foreground hover:bg-sidebar-foreground/20"
              )}
            >
              {name}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
};

export default MistriSearch;
