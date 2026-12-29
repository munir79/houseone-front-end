"use client";

import { useState } from "react";
import { Building2, PencilLine } from "lucide-react";
import SaleChoices from "@/components/sale/SaleChoices";
import Select from "@/components/ui/Select";
import Skeleton from "@/components/ui/Skeleton";
import { ALL_PROPERTIES, useWorkspace } from "@/hooks/useWorkspace";
import { useGetMyProfileQuery } from "@/redux/features/auth/authApi";
import { useGetPropertiesQuery } from "@/redux/features/property/propertyApi";
import { useGetPropertyUnitsQuery } from "@/redux/features/unit/unitApi";

const SOURCES = [
  { value: "mine", label: "From my properties" },
  { value: "manual", label: "Enter manually" },
];
const SOURCE_ICONS = { mine: Building2, manual: PencilLine };
const WHOLE = "whole";
const text = (value) => (value === null || value === undefined ? "" : String(value));

// বাছা বাড়ি/মার্কেট (আর ইউনিট) থেকে form এর ঘর — পরে হাতে বদলানো যায়
export const prefillFrom = (property, unit = null) => {
  const [lng, lat] = property.location?.coordinates ?? [];
  const base = {
    property: property._id,
    district: property.city ?? "",
    areaName: property.area ?? "",
    place: lat && lng ? { label: property.area || property.name, lat, lng } : { label: "", lat: null, lng: null },
  };
  if (!unit)
    return {
      ...base,
      type: "building",
      title: property.name,
      floors: text(property.totalFloors),
      units: property.unitCount ? String(property.unitCount) : "",
    };
  const isShop = property.kind === "market" || ["Shop", "Office"].includes(unit.type);
  return {
    ...base,
    type: isShop ? "shop" : "flat",
    title: `${isShop ? "Shop" : "Flat"} ${unit.name}, ${property.name}`,
    sqft: text(unit.sizeSqft),
    floor: text(unit.floor),
    beds: isShop ? "" : text(unit.bedrooms),
    baths: isShop ? "" : text(unit.bathrooms),
    marketName: isShop ? property.name : "",
  };
};

const floorLabel = (floor) => (floor === 0 ? "ground floor" : floor < 0 ? `basement ${-floor}` : `floor ${floor}`);

// নতুন বিক্রির পোস্ট — নিজের বাড়ি/মার্কেট থেকে (পুরো বা একটা ফ্ল্যাট/দোকান), অথবা হাতে লেখা
// কোনো বাড়ির menu র ভেতর থেকে খুললে শুধু সেই বাড়ি; বাইরে থেকে খুললে নিজের সব
// onPick(prefill | null) — null মানে হাতে লেখা, আগের ভরা ঘর খালি
const SaleSourcePicker = ({ onPick }) => {
  const { data: profile } = useGetMyProfileQuery();
  const { data, isLoading } = useGetPropertiesQuery(ALL_PROPERTIES);
  const me = profile?.data?._id;
  // শুধু নিজের (মূল মালিক) — অংশীদার বা অ্যাক্সেস পাওয়া জন বিক্রি করেন না
  const { workspaceId } = useWorkspace();
  const owned = (data?.data?.data ?? []).filter((property) => property.owner === me && !property.myAccess);
  const here = owned.find(({ _id }) => _id === workspaceId) ?? null;
  const mine = here ? [here] : owned;
  const [source, setSource] = useState("manual");
  const [propertyId, setPropertyId] = useState("");
  const [part, setPart] = useState("");
  const property = mine.find(({ _id }) => _id === propertyId) ?? null;
  const { data: unitData, isFetching: isLoadingUnits } = useGetPropertyUnitsQuery(propertyId, { skip: !propertyId });
  const units = unitData?.data ?? [];
  // অন্যের বিল্ডিংয়ে আমার ফ্ল্যাট — পুরো বিল্ডিং আমার নয়
  const canSellWhole = property && property.kind !== "flats";

  const pickSource = (value) => {
    setSource(value);
    setPropertyId("");
    setPart("");
    onPick(null);
    // এই বাড়ির ভেতর থেকে — বাড়ি বাছতে হয় না
    if (value === "mine" && here) pickProperty(here._id);
  };
  const pickProperty = (id) => {
    setPropertyId(id);
    const next = mine.find(({ _id }) => _id === id);
    const whole = next && next.kind !== "flats";
    setPart(whole ? WHOLE : "");
    onPick(whole ? prefillFrom(next) : null);
  };
  const pickPart = (value) => {
    setPart(value);
    if (!value) return onPick(null);
    onPick(
      value === WHOLE
        ? prefillFrom(property)
        : prefillFrom(
            property,
            units.find(({ _id }) => _id === value),
          ),
    );
  };

  if (isLoading) return <Skeleton className="h-12 w-full rounded-xl" />;
  if (mine.length === 0) return null;

  return (
    <div data-sale-source className="flex flex-col gap-3 rounded-xl border border-border bg-canvas p-3">
      <p className="text-sm font-semibold">{here ? `Is it ${here.name}, or a ${here.kind === "market" ? "shop" : "flat"} in it?` : "Is it one of your properties on Grihox?"}</p>
      <SaleChoices name="source" options={here ? [{ value: "mine", label: here.kind === "market" ? "This market" : "This property" }, SOURCES[1]] : SOURCES} value={source} onChange={pickSource} icons={SOURCE_ICONS} columns="sm:grid-cols-2" />
      {source === "mine" && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {here ? (
            <div data-sale-here className="flex flex-col gap-1.5">
              <span className="text-sm font-medium">Property</span>
              <p className="flex min-h-11 items-center gap-2 rounded-md border border-border bg-surface px-3 text-sm font-semibold">
                <Building2 className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span className="truncate">{here.name}</span>
              </p>
            </div>
          ) : (
            <Select
              id="saleFromProperty"
              label="Property"
              placeholder="Choose"
              options={mine.map(({ _id, name, kind }) => ({
                value: _id,
                label: `${name}${kind === "market" ? " (market)" : kind === "flats" ? " (my flat)" : ""}`,
              }))}
              value={propertyId}
              onChange={(e) => pickProperty(e.target.value)}
            />
          )}
          {property && (
            <Select
              id="saleFromPart"
              label="What are you selling?"
              placeholder={isLoadingUnits ? "Loading…" : "Choose"}
              disabled={isLoadingUnits}
              options={[
                ...(canSellWhole
                  ? [
                      {
                        value: WHOLE,
                        label: property.kind === "market" ? "The full market" : "The full building",
                      },
                    ]
                  : []),
                ...units.map(({ _id, name, type, floor }) => ({
                  value: _id,
                  label: `${type === "Shop" || property.kind === "market" ? "Shop" : type} ${name} · ${floorLabel(floor)}`,
                })),
              ]}
              value={part}
              onChange={(e) => pickPart(e.target.value)}
            />
          )}
        </div>
      )}
      {source === "mine" && part && <p className="text-xs text-muted">We filled in what Grihox knows. Check it, then add the price and photos.</p>}
    </div>
  );
};

export default SaleSourcePicker;
