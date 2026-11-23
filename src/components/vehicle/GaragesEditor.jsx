"use client";

import { Check, MapPin, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import LocationSearch, { MY_LOCATION } from "@/components/toLet/LocationSearch";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import { cn } from "@/lib/cn";
import { DISTRICT_OPTIONS } from "@/lib/districts";
import { areaShortName } from "@/lib/mistriOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { REACH_OPTIONS } from "@/lib/vehicleOptions";
import { useLazyReversePlaceQuery } from "@/redux/features/location/locationApi";

export const emptyGarage = (district = "") => ({ key: Math.random().toString(36).slice(2), district, place: { label: "", lat: null, lng: null }, areaName: "", reachKm: 10 });

const GARAGE_LIMIT = { individual: 3, company: 20 };

// একটা গ্যারেজ — জেলা, গাড়ি কোথায় থাকে, মাল তুলতে কত দূর যান
const GarageCard = ({ garage, index, kind, usedDistricts, canRemove, onChange, onRemove }) => {
  const [reversePlace, { isFetching }] = useLazyReversePlaceQuery();

  // জায়গা বাছলে নাম নিজে বসে; GPS হলে কাছের জায়গার নাম এনে
  const handlePlace = async (place) => {
    onChange({ place, ...(place.lat && place.label !== MY_LOCATION ? { areaName: areaShortName(place.label) } : {}) });
    if (place.lat && place.label === MY_LOCATION) {
      const result = await reversePlace({ lat: place.lat, lng: place.lng }).unwrap().catch(() => null);
      const name = result?.data?.area || result?.data?.name || areaShortName(result?.data?.label);
      if (name) onChange({ areaName: name.slice(0, 60) });
      else toast.error("জায়গার নাম পাওয়া যায়নি — নিজে লিখে দিন");
    }
  };

  const districtOptions = DISTRICT_OPTIONS.filter(({ value }) => kind === "company" || value === garage.district || !usedDistricts.includes(value));

  return (
    <div data-garage-card={index} className="flex flex-col gap-4 rounded-xl border border-border bg-background/50 p-3 sm:p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-sm font-semibold">
          <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
          {kind === "company" ? `গ্যারেজ ${toBanglaNumber(index + 1)}` : `জেলা ${toBanglaNumber(index + 1)}`}
        </p>
        {canRemove && (
          <button type="button" onClick={onRemove} aria-label="সরান" className="flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-danger-soft hover:text-danger">
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Select id={`garageDistrict-${index}`} label="কোন জেলায় কাজ করেন" placeholder="জেলা বাছুন" options={districtOptions} value={garage.district} onChange={(e) => onChange({ district: e.target.value })} />
        <div>
          <LocationSearch id={`garagePlace-${index}`} label="গাড়ি কোথায় থাকে" value={garage.place} onChange={handlePlace} />
        </div>
        <Input id={`garageArea-${index}`} label="জায়গার নাম (গ্রাহক যা দেখবেন)" placeholder={isFetching ? "জায়গার নাম আনা হচ্ছে…" : "যেমন: মিরপুর ১০"} maxLength={60} value={garage.areaName} onChange={(e) => onChange({ areaName: e.target.value })} className="sm:col-span-2" />
      </div>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">মাল তুলতে কত দূর যান?</legend>
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          {REACH_OPTIONS.map((option) => {
            const isPicked = option.km === garage.reachKm;
            return (
              <label key={option.km} data-reach={option.km} className={cn("flex min-h-14 cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-primary", isPicked ? "border-primary bg-primary-soft ring-1 ring-primary" : "border-border bg-surface hover:border-primary")}>
                <input type="radio" name={`garageReach-${index}`} checked={isPicked} onChange={() => onChange({ reachKm: option.km })} className="sr-only" />
                <span className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded-full border", isPicked ? "border-primary bg-primary text-primary-foreground" : "border-border")} aria-hidden="true">
                  {isPicked && <Check className="h-3 w-3" />}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold">{option.label}</span>
                  <span className="block text-xs text-muted">{option.hint}</span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
};

// কোথা থেকে কাজ নেন — একক মালিক প্রতি জেলায় একটা জায়গা (৩টা জেলা), কোম্পানি ২০টা গ্যারেজ
const GaragesEditor = ({ garages, onChange, kind, error }) => {
  const limit = GARAGE_LIMIT[kind];
  const used = garages.map(({ district }) => district).filter(Boolean);
  // সবসময় সবচেয়ে নতুন তালিকার উপর — জায়গার নাম পরে এলেও আগে বসানো জায়গা মুছে না যায়
  const update = (key, patch) => onChange((current) => current.map((garage) => (garage.key === key ? { ...garage, ...patch } : garage)));

  return (
    <div data-garages-editor className="flex flex-col gap-3">
      {garages.map((garage, index) => (
        <GarageCard
          key={garage.key}
          garage={garage}
          index={index}
          kind={kind}
          usedDistricts={used}
          canRemove={garages.length > 1}
          onChange={(patch) => update(garage.key, patch)}
          onRemove={() => onChange((current) => current.filter(({ key }) => key !== garage.key))}
        />
      ))}
      {error && <p className="text-sm text-danger">{error}</p>}
      {garages.length < limit && (
        <Button type="button" variant="outline" data-add-garage onClick={() => onChange((current) => [...current, emptyGarage()])} className="w-full sm:w-fit">
          <Plus className="h-4 w-4" aria-hidden="true" />
          {kind === "company" ? "আরেকটা গ্যারেজ যোগ করুন" : "আরেকটা জেলা যোগ করুন"}
        </Button>
      )}
    </div>
  );
};

export default GaragesEditor;
