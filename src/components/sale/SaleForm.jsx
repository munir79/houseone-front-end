"use client";

import { useState } from "react";
import { Building2, Home, LandPlot, Store } from "lucide-react";
import { toast } from "sonner";
import { Panel } from "@/components/provider/FormParts";
import SaleChoices from "@/components/sale/SaleChoices";
import SaleSourcePicker from "@/components/sale/SaleSourcePicker";
import LocationSearch from "@/components/toLet/LocationSearch";
import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import Input from "@/components/ui/Input";
import MultiImageUpload from "@/components/ui/MultiImageUpload";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import { DISTRICT_OPTIONS_EN } from "@/lib/districts";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { LAND_UNITS, SALE_TYPES } from "@/lib/saleOptions";
import { useCreateSaleMutation, useUpdateSaleMutation } from "@/redux/features/sale/saleApi";

const TYPE_ICONS = { land: LandPlot, flat: Home, building: Building2, shop: Store };
const EMPTY = {
  kind: "sell",
  type: "flat",
  title: "",
  description: "",
  price: "",
  negotiable: true,
  district: "",
  areaName: "",
  place: { label: "", lat: null, lng: null },
  landSize: "",
  landUnit: "katha",
  roadFeet: "",
  sqft: "",
  beds: "",
  baths: "",
  floor: "",
  hasLift: false,
  hasParking: false,
  floors: "",
  units: "",
  rentIncome: "",
  marketName: "",
  papers: { dolil: false, khatian: false, namjari: false },
  contactName: "",
  contactPhone: "",
  property: null,
};
// নিজের সম্পদ থেকে ভরা ঘর — অন্য সম্পদ বাছলে বা হাতে লিখলে আবার খালি
const FROM_PROPERTY = Object.fromEntries(["property", "title", "district", "areaName", "place", "landSize", "roadFeet", "sqft", "beds", "baths", "floor", "floors", "units", "rentIncome", "marketName"].map((key) => [key, EMPTY[key]]));
const digits = (value) => value.replace(/[^\d.]/g, "");
// আগের পোস্ট থেকে — সংখ্যাগুলো লেখার ঘরে
const fromPost = (post) => ({
  ...EMPTY,
  ...Object.fromEntries(Object.entries(post).filter(([key]) => key in EMPTY && post[key] !== null && post[key] !== undefined).map(([key, value]) => [key, typeof value === "number" ? String(value) : value])),
  place: post.point ? { label: post.areaName, lat: post.point.coordinates[1], lng: post.point.coordinates[0] } : EMPTY.place,
});

// কেনা-বেচার পোস্ট — নতুন বা বদল; ধরন বাছলে সেই ধরনের ঘর আসে
// Drawer এর ভেতরে — kind: Sell বা Buy পাতা থেকে; post — বদলাতে আগের পোস্ট; নতুন বিক্রিতে নিজের বাড়ি/মার্কেট থেকে ভরা যায়
const SaleForm = ({ kind: pageKind = "sell", post = null, onDone, onCancel }) => {
  const [values, setValues] = useState(() => (post ? fromPost(post) : { ...EMPTY, kind: pageKind }));
  const [photos, setPhotos] = useState(post?.photos ?? []);
  const [isUploading, setIsUploading] = useState(false);
  const [createSale, { isLoading: isCreating }] = useCreateSaleMutation();
  const [updateSale, { isLoading: isUpdating }] = useUpdateSaleMutation();
  const set = (patch) => setValues((prev) => ({ ...prev, ...patch }));
  const { type, kind } = values;
  const hasLand = type === "land" || type === "building";
  const hasRoom = type === "flat" || type === "shop";
  const isSell = kind === "sell";
  // বদলানোর সময় বাড়ি ↔ দোকান নয় (package আলাদা)
  const lockedProduct = post ? SALE_TYPES.find(({ value }) => value === post.type)?.product : null;
  const types = lockedProduct ? SALE_TYPES.filter(({ product }) => product === lockedProduct) : SALE_TYPES;
  // নিজের সম্পদ থেকে বাছলে ধরনও সেখান থেকে
  const isFromProperty = !post && Boolean(values.property);
  const pickFrom = (prefill) => set({ ...FROM_PROPERTY, ...prefill });

  const submit = async (event) => {
    event.preventDefault();
    if (!values.place.lat) return toast.error("Pick the location on the search box");
    const { place, ...rest } = values;
    const body = { ...rest, lat: place.lat, lng: place.lng, photos: photos.map(({ publicId, version, signature, url }) => ({ publicId, version, signature, url })) };
    try {
      if (post) await updateSale({ id: post._id, ...body }).unwrap();
      else await createSale(body).unwrap();
      toast.success(post ? "Post updated" : "Your post is live");
      onDone?.();
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't save. Please try again."));
    }
  };

  return (
    <form data-sale-form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <Panel title={isSell ? "What are you selling?" : "What do you want to buy?"}>
        {!post && isSell && <SaleSourcePicker onPick={pickFrom} />}
        <SaleChoices name="type" options={types} value={type} onChange={(value) => set({ type: value })} icons={TYPE_ICONS} disabled={isFromProperty} columns="" />
      </Panel>

      <Panel title="Details">
        <Input id="saleTitle" label="Title" placeholder={isSell ? "e.g. 3 bed flat near Dhanmondi Lake" : "e.g. Looking for a 5 katha plot in Purbachal"} maxLength={100} value={values.title} onChange={(e) => set({ title: e.target.value })} />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input id="salePrice" inputMode="numeric" label={isSell ? "Price (৳)" : "Budget up to (৳, optional)"} placeholder="e.g. 4500000" value={values.price} onChange={(e) => set({ price: digits(e.target.value) })} />
          <div className="flex items-end pb-1">
            <Checkbox id="saleNegotiable" label="Price is negotiable" checked={values.negotiable} onChange={(e) => set({ negotiable: e.target.checked })} />
          </div>
        </div>
        {hasLand && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Input id="saleLand" inputMode="decimal" label="Land size" placeholder="e.g. 5" value={values.landSize} onChange={(e) => set({ landSize: digits(e.target.value) })} />
            <Select id="saleLandUnit" label="Unit" options={LAND_UNITS.map(({ value, label }) => ({ value, label }))} value={values.landUnit} onChange={(e) => set({ landUnit: e.target.value })} />
            <Input id="saleRoad" inputMode="numeric" label="Road width (feet, optional)" value={values.roadFeet} onChange={(e) => set({ roadFeet: digits(e.target.value) })} />
          </div>
        )}
        {hasRoom && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input id="saleSqft" inputMode="numeric" label="Size (sqft)" placeholder="e.g. 1250" value={values.sqft} onChange={(e) => set({ sqft: digits(e.target.value) })} />
            <Input id="saleFloor" inputMode="numeric" label="Floor (optional)" value={values.floor} onChange={(e) => set({ floor: digits(e.target.value) })} />
          </div>
        )}
        {type === "flat" && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <Input id="saleBeds" inputMode="numeric" label="Bedrooms" value={values.beds} onChange={(e) => set({ beds: digits(e.target.value) })} />
              <Input id="saleBaths" inputMode="numeric" label="Bathrooms" value={values.baths} onChange={(e) => set({ baths: digits(e.target.value) })} />
            </div>
            <div className="flex flex-wrap gap-x-6">
              <Checkbox id="saleLift" label="Lift" checked={values.hasLift} onChange={(e) => set({ hasLift: e.target.checked })} />
              <Checkbox id="saleParking" label="Car parking" checked={values.hasParking} onChange={(e) => set({ hasParking: e.target.checked })} />
            </div>
          </>
        )}
        {type === "building" && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Input id="saleFloors" inputMode="numeric" label="Floors" value={values.floors} onChange={(e) => set({ floors: digits(e.target.value) })} />
            <Input id="saleUnits" inputMode="numeric" label="Units" value={values.units} onChange={(e) => set({ units: digits(e.target.value) })} />
            <Input id="saleRent" inputMode="numeric" label="Monthly rent income (৳)" value={values.rentIncome} onChange={(e) => set({ rentIncome: digits(e.target.value) })} />
          </div>
        )}
        {type === "shop" && <Input id="saleMarket" label="Market / building name (optional)" maxLength={80} value={values.marketName} onChange={(e) => set({ marketName: e.target.value })} />}
        <Textarea id="saleDescription" label="Description" rows={4} maxLength={1500} placeholder={isSell ? "Facing, nearby roads and schools, why selling…" : "What exactly you want, preferred areas, when…"} value={values.description} onChange={(e) => set({ description: e.target.value })} />
      </Panel>

      <Panel title="Location" hint="Buyers see the area on a map, not your exact address.">
        <LocationSearch id="salePlace" label="Search the area" value={values.place} onChange={(place) => set({ place, ...(place.lat ? { areaName: values.areaName || place.label.split(",")[0].slice(0, 60), ...(place.district ? { district: place.district } : {}) } : {}) })} />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Select id="saleDistrict" label="District" placeholder="Choose" options={DISTRICT_OPTIONS_EN} value={values.district} onChange={(e) => set({ district: e.target.value })} />
          <Input id="saleArea" label="Area name" placeholder="e.g. Mirpur 10" maxLength={60} value={values.areaName} onChange={(e) => set({ areaName: e.target.value })} />
        </div>
      </Panel>

      {isSell && (
        <Panel title="Photos and papers">
          <MultiImageUpload target="sale" photos={photos} onChange={setPhotos} onBusyChange={setIsUploading} max={6} lang="en" />
          <div className="flex flex-wrap gap-x-6">
            {[
              ["dolil", "Deed (dolil) ready"],
              ["khatian", "Khatian ready"],
              ["namjari", "Mutation (namjari) done"],
            ].map(([key, label]) => (
              <Checkbox key={key} id={`salePaper-${key}`} label={label} checked={values.papers[key]} onChange={(e) => set({ papers: { ...values.papers, [key]: e.target.checked } })} />
            ))}
          </div>
        </Panel>
      )}

      <Panel title="Contact" hint="Your number is hidden until someone taps “Show number”.">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input id="saleContactName" label="Name" maxLength={60} value={values.contactName} onChange={(e) => set({ contactName: e.target.value })} />
          <Input id="saleContactPhone" inputMode="tel" label="Mobile" placeholder="01XXXXXXXXX" value={values.contactPhone} onChange={(e) => set({ contactPhone: e.target.value })} />
        </div>
      </Panel>

      <div className="sticky -bottom-5 z-10 -mx-4 -mb-5 flex justify-end gap-2 border-t border-border bg-canvas/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" data-sale-save disabled={isCreating || isUpdating || isUploading}>
          {isCreating || isUpdating ? "Saving…" : post ? "Save changes" : "Publish post"}
        </Button>
      </div>
    </form>
  );
};

export default SaleForm;
