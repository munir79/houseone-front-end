"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { toast } from "sonner";
import LocationSearch from "@/components/toLet/LocationSearch";
import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import Select from "@/components/ui/Select";

// কাজ আর এলাকা — এলাকা ছাড়া খোঁজা হয় না, কারণ কাছের মিস্ত্রিই দরকার
const MistriSearch = ({ workTypes }) => {
  const router = useRouter();
  const params = useSearchParams();
  const lat = Number(params.get("lat"));
  const lng = Number(params.get("lng"));
  const [work, setWork] = useState(params.get("work") ?? "");
  const [place, setPlace] = useState(lat && lng ? { label: params.get("place") ?? "", lat, lng } : { label: "", lat: null, lng: null });
  const [filters, setFilters] = useState({ rating: params.get("rating") === "4", verified: params.get("verified") === "1", open: params.get("open") === "1" });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!place.lat) return toast.error("এলাকা বাছুন — তালিকা থেকে, বা পাশের বোতামে নিজের লোকেশন");
    const query = new URLSearchParams({ lat: String(place.lat), lng: String(place.lng), place: place.label.slice(0, 80) });
    if (work) query.set("work", work);
    if (filters.rating) query.set("rating", "4");
    if (filters.verified) query.set("verified", "1");
    if (filters.open) query.set("open", "1");
    router.push(`/find-mistri?${query.toString()}`);
  };

  const toggle = (key) => (e) => setFilters((prev) => ({ ...prev, [key]: e.target.checked }));

  return (
    <form data-mistri-search onSubmit={handleSubmit} noValidate className="flex flex-col gap-3 rounded-2xl bg-surface p-4 text-foreground shadow-card">
      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto] md:items-end">
        <Select id="mistriWork" label="কী কাজ" options={[{ value: "", label: "সব কাজ" }, ...workTypes.map(({ _id, name }) => ({ value: _id, label: name }))]} value={work} onChange={(e) => setWork(e.target.value)} />
        <LocationSearch id="mistriWhere" label="কোথায়" value={place} onChange={setPlace} />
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
  );
};

export default MistriSearch;
