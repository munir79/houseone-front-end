"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BadgeDollarSign, HardHat, Home, Search, Truck, Wrench } from "lucide-react";
import LocationSearch from "@/components/toLet/LocationSearch";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/cn";

const EMPTY_PLACE = { label: "", lat: null, lng: null };

// প্রতিটা tab — কোন পাতায় যায়, জায়গা কীভাবে পাঠায় (প্রতিটা পাতার নিজের URL)
const TABS = [
  {
    key: "rent",
    label: "Rent",
    icon: Home,
    hint: "Flats, rooms, shops and offices for rent",
    href: (place) => {
      if (!place.lat) return "/to-let";
      const query = new URLSearchParams({ near: `${place.lat},${place.lng}`, place: place.label.slice(0, 80) });
      if (place.box) query.set("box", place.box.join(","));
      return `/to-let?${query.toString()}#results`;
    },
  },
  {
    key: "buy",
    label: "Buy",
    icon: BadgeDollarSign,
    hint: "Land, flats, buildings and shops for sale",
    href: (place) => (place.lat ? `/buy-sell?${new URLSearchParams({ lat: String(place.lat), lng: String(place.lng), place: place.label.slice(0, 80), km: "10" }).toString()}#results` : "/buy-sell"),
  },
  {
    key: "mistri",
    label: "Mistri",
    icon: Wrench,
    hint: "Electrician, plumber, painter and more near you",
    href: (place) => (place.lat ? `/find-mistri?${new URLSearchParams({ lat: String(place.lat), lng: String(place.lng), place: place.label.slice(0, 80) }).toString()}` : "/find-mistri"),
  },
  {
    key: "vehicle",
    label: "Vehicle",
    icon: Truck,
    hint: "Pickup, van and truck for moving and goods",
    href: (place) => {
      if (!place.lat) return "/find-vehicle";
      const query = new URLSearchParams({ lat: String(place.lat), lng: String(place.lng), place: place.label.slice(0, 80) });
      if (place.district) query.set("district", place.district);
      return `/find-vehicle?${query.toString()}#results`;
    },
  },
  {
    key: "engineer",
    label: "Engineer",
    icon: HardHat,
    hint: "Engineers, architects, builders and interior designers",
    href: (place) => (place.district ? `/find-engineer?${new URLSearchParams({ district: place.district }).toString()}` : "/find-engineer"),
  },
];

// home এর hero — এক বাক্সে পাঁচ রকম খোঁজা; জায়গা বাছলে সেই পাতায় সেই জায়গার কাছেরগুলো
const HomeSearch = () => {
  const router = useRouter();
  const [tab, setTab] = useState(TABS[0]);
  const [place, setPlace] = useState(EMPTY_PLACE);

  const handleSubmit = (event) => {
    event.preventDefault();
    router.push(tab.href(place));
  };

  return (
    <form data-home-search onSubmit={handleSubmit} className="flex flex-col gap-3 rounded-2xl border border-sidebar-foreground/25 bg-sidebar-foreground/10 p-3 shadow-card backdrop-blur-md sm:p-4">
      <div role="tablist" aria-label="What are you looking for?" className="grid grid-cols-5 gap-1 rounded-xl bg-sidebar/40 p-1">
        {TABS.map((item) => {
          const Icon = item.icon;
          const isOn = item.key === tab.key;
          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={isOn}
              data-home-tab={item.key}
              onClick={() => setTab(item)}
              className={cn("flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-lg px-1 text-xs font-semibold transition-colors sm:flex-row sm:gap-1.5 sm:text-sm", isOn ? "bg-accent text-accent-foreground" : "text-sidebar-foreground hover:bg-sidebar-foreground/10")}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {item.label}
            </button>
          );
        })}
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end [&_label]:text-sidebar-foreground">
        <div className="min-w-0 flex-1">
          <LocationSearch id="homePlace" label={tab.hint} placeholder="Area, road or place name" value={place} onChange={setPlace} />
        </div>
        <Button type="submit" size="lg" variant="accent" data-home-go className="sm:min-w-36">
          <Search className="h-4 w-4" aria-hidden="true" />
          Search
        </Button>
      </div>
    </form>
  );
};

export default HomeSearch;
