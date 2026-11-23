"use client";

import { useState } from "react";
import { Check, Loader2, MapPin, X } from "lucide-react";
import { toast } from "sonner";
import LocationSearch, { MY_LOCATION } from "@/components/toLet/LocationSearch";
import { cn } from "@/lib/cn";
import { MAX_AREAS, RADIUS_OPTIONS, areaShortName } from "@/lib/mistriOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useLazyReversePlaceQuery } from "@/redux/features/location/locationApi";

const EMPTY_PLACE = { label: "", lat: null, lng: null };

// দুই জায়গার দূরত্ব মিটারে — একই এলাকা দুবার না দিতে (backend এও একই নিয়ম)
const metersBetween = (a, b) => {
  const rad = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h));
};

// কোন কোন এলাকায় কাজ করেন (৫টা পর্যন্ত) আর প্রতিটা থেকে কত দূর যান
const ServiceAreaPicker = ({ areas, onChange, radiusKm, onRadiusChange, onDistrict, error }) => {
  const [place, setPlace] = useState(EMPTY_PLACE);
  const [reversePlace, { isFetching: isLocating }] = useLazyReversePlaceQuery();
  const isFull = areas.length >= MAX_AREAS;

  const add = (area) => {
    const twice = areas.find((other) => other.name.toLowerCase() === area.name.toLowerCase() || metersBetween(other, area) < 300);
    if (twice) return toast.error(`"${twice.name}" আগেই দেওয়া আছে`);
    onChange([...areas, area]);
  };

  // তালিকা থেকে বাছলে নাম সাথে সাথে; GPS হলে কাছের জায়গার নাম এনে
  const handlePlace = async (next) => {
    if (!next.lat) return setPlace(next);
    setPlace(EMPTY_PLACE);
    if (next.label !== MY_LOCATION) return add({ name: areaShortName(next.label), lat: next.lat, lng: next.lng });

    const result = await reversePlace({ lat: next.lat, lng: next.lng }).unwrap().catch(() => null);
    const found = result?.data;
    const name = found?.area || found?.name || areaShortName(found?.label) || found?.district;
    if (!name) return toast.error("জায়গার নাম পাওয়া যায়নি — এলাকার নাম লিখে খুঁজুন");
    if (areas.length === 0 && found.district) onDistrict?.(found.district);
    add({ name: name.slice(0, 60), lat: next.lat, lng: next.lng });
  };

  const remove = (index) => onChange(areas.filter((_, position) => position !== index));

  return (
    <div data-area-picker className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        {areas.length > 0 && (
          <ul data-area-chips className="flex flex-wrap gap-2">
            {areas.map((area, index) => (
              <li key={`${area.lat},${area.lng}`} data-area-chip={area.name} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-primary/30 bg-primary-soft py-1 pr-1 pl-3 text-sm font-semibold text-primary">
                <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="max-w-[14rem] truncate">{area.name}</span>
                {index === 0 && <span className="rounded-md bg-surface px-1.5 py-0.5 text-[11px] font-medium text-muted">মূল</span>}
                <button type="button" onClick={() => remove(index)} aria-label={`${area.name} সরান`} className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-surface">
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}

        {isFull ? (
          <p className="text-sm text-muted">সর্বোচ্চ {toBanglaNumber(MAX_AREAS)}টা এলাকা দেওয়া হয়েছে। নতুন দিতে আগে একটা সরান।</p>
        ) : (
          <div>
            <LocationSearch
              id="mistriPlace"
              label={areas.length === 0 ? "প্রথম এলাকা — যেখানে বেশি কাজ করেন" : `আরও এলাকা যোগ করুন (${toBanglaNumber(areas.length)}/${toBanglaNumber(MAX_AREAS)})`}
              value={place}
              onChange={handlePlace}
            />
            {isLocating && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted">
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                জায়গার নাম আনা হচ্ছে
              </p>
            )}
          </div>
        )}
        {error && <p className="text-sm text-danger">{error}</p>}
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">প্রতিটা এলাকা থেকে কত দূর পর্যন্ত যাবেন?</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {RADIUS_OPTIONS.map((option) => {
            const isPicked = option.km === radiusKm;
            return (
              <label
                key={option.km}
                data-radius={option.km}
                className={cn(
                  "flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-primary",
                  isPicked ? "border-primary bg-primary-soft ring-1 ring-primary" : "border-border bg-surface hover:border-primary"
                )}
              >
                <input type="radio" name="mistriRadius" value={option.km} checked={isPicked} onChange={() => onRadiusChange(option.km)} className="sr-only" />
                <span className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded-full border", isPicked ? "border-primary bg-primary text-primary-foreground" : "border-border")} aria-hidden="true">
                  {isPicked && <Check className="h-3 w-3" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">{option.label}</span>
                  <span className="block text-xs text-muted">{option.hint}</span>
                </span>
                <span className="shrink-0 rounded-md bg-background px-2 py-0.5 text-xs font-semibold text-muted">{toBanglaNumber(option.km)} কিমি</span>
              </label>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
};

export default ServiceAreaPicker;
