"use client";

import { useState } from "react";
import Link from "next/link";
import { Lock, Pencil, Plus, Search, Trash2, Truck, Wrench } from "lucide-react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Drawer, { useDrawerClose } from "@/components/ui/Drawer";
import Input from "@/components/ui/Input";
import MultiImageUpload from "@/components/ui/MultiImageUpload";
import Select from "@/components/ui/Select";
import { cn } from "@/lib/cn";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { LIMITS, VEHICLE_TYPES, typeName } from "@/lib/vehicleOptions";
import { useAddVehicleMutation, useRemoveVehicleMutation, useSetVehicleStatusMutation, useUpdateVehicleMutation } from "@/redux/features/vehicle/vehicleApi";

const PHONE = /^01[3-9]\d{8}$/;
const FILTERS = [
  { value: "all", label: "সব" },
  { value: "active", label: "চালু" },
  { value: "repair", label: "এখন বন্ধ" },
];
const formOf = (vehicle) => ({
  type: vehicle?.type ?? "",
  tons: vehicle?.tons ?? "",
  covered: vehicle?.covered ?? false,
  regNo: vehicle?.regNo ?? "",
  driverName: vehicle?.driverName ?? "",
  driverPhone: vehicle?.driverPhone ?? "",
  garage: vehicle?.garage ?? "",
  status: vehicle?.status ?? "active",
});

// একটা গাড়ির ফর্ম — ছবি, ধরন, টন, কাভার্ড, নম্বর (গোপন), চালক, গ্যারেজ; সেভ হলে drawer বন্ধ
const VehicleForm = ({ vehicle, profile }) => {
  const close = useDrawerClose();
  const [values, setValues] = useState(() => formOf(vehicle));
  const [photo, setPhoto] = useState(vehicle?.photo ? [vehicle.photo] : []);
  const [isUploading, setIsUploading] = useState(false);
  const [errors, setErrors] = useState({});
  const [addVehicle, { isLoading: isAdding }] = useAddVehicleMutation();
  const [updateVehicle, { isLoading: isUpdating }] = useUpdateVehicleMutation();
  const isCompany = profile.kind === "company";
  const set = (patch) => setValues((prev) => ({ ...prev, ...patch }));
  // Free — কাজ পাওয়া গাড়ি ভরে গেছে, নতুনটা package এর বাইরে থাকবে
  const willBeLocked = !vehicle && profile.vehicleLimit !== null && profile.vehicleLimit !== undefined && profile.vehicles.filter(({ status, isOverLimit }) => status === "active" && !isOverLimit).length >= profile.vehicleLimit;

  const handleSubmit = async (event) => {
    event.preventDefault();
    const next = {};
    if (!values.type) next.type = "গাড়ির ধরন বাছুন";
    if (values.driverPhone && !PHONE.test(values.driverPhone.replace(/[\s-]/g, ""))) next.driverPhone = "সঠিক মোবাইল নম্বর লিখুন";
    setErrors(next);
    if (Object.keys(next).length) return;
    const body = { ...values, tons: values.tons === "" ? null : Number(values.tons), garage: values.garage || null, photo: photo[0] ?? null };
    try {
      if (vehicle) await updateVehicle({ id: vehicle._id, ...body }).unwrap();
      else await addVehicle(body).unwrap();
      toast.success(vehicle ? "গাড়ি সেভ হয়েছে" : "গাড়ি যোগ হয়েছে");
      close();
    } catch (err) {
      toast.error(getErrorMessage(err, "সেভ হয়নি।"));
    }
  };

  return (
    <form data-vehicle-drawer onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      {willBeLocked && (
        <p data-fleet-will-lock className="flex items-start gap-2 rounded-xl border border-warning/30 bg-warning-soft/60 px-3 py-2.5 text-sm text-warning-foreground">
          <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          Free package এ ১টা গাড়ি কাজ পায়। এই গাড়ি যোগ হবে, কিন্তু package এর বাইরে থাকবে — Pro নিলে চালু হবে।
        </p>
      )}
      <div className="flex flex-col gap-1.5">
        <p className="text-sm font-medium">গাড়ির ছবি</p>
        <MultiImageUpload target="vehicle" photos={photo} onChange={setPhoto} onBusyChange={setIsUploading} max={1} hasCover={false} />
        <p className="text-xs text-muted">ছবি থাকলে গ্রাহক গাড়ি দেখে ভরসা পান — public পাতায় দেখায়।</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Select id="fleetType" label="ধরন" placeholder="বাছুন" options={VEHICLE_TYPES.map(({ key, name }) => ({ value: key, label: name }))} value={values.type} error={errors.type} onChange={(e) => set({ type: e.target.value, ...(e.target.value === "covered_van" ? { covered: true } : {}) })} />
        <Input id="fleetTons" type="number" inputMode="decimal" min="0" max="60" step="0.5" label="কত টন (ঐচ্ছিক)" value={values.tons} onChange={(e) => set({ tons: e.target.value })} />
        <Input id="fleetReg" label="গাড়ির নম্বর (ঐচ্ছিক, গোপন)" placeholder="ঢাকা মেট্রো ন-১২-৩৪৫৬" value={values.regNo} onChange={(e) => set({ regNo: e.target.value })} />
        {isCompany && profile.garages.length > 1 && (
          <Select id="fleetGarage" label="কোন গ্যারেজে থাকে" options={[{ value: "", label: "যেকোনো" }, ...profile.garages.map(({ _id, areaName, district }) => ({ value: _id, label: `${areaName} · ${district}` }))]} value={values.garage} onChange={(e) => set({ garage: e.target.value })} />
        )}
        <Input id="fleetDriver" label="চালকের নাম (ঐচ্ছিক)" value={values.driverName} onChange={(e) => set({ driverName: e.target.value })} />
        <Input id="fleetDriverPhone" type="tel" inputMode="tel" label="চালকের মোবাইল (ঐচ্ছিক)" placeholder="01XXXXXXXXX" value={values.driverPhone} error={errors.driverPhone} onChange={(e) => set({ driverPhone: e.target.value })} />
      </div>
      <div className="flex flex-wrap gap-x-5">
        <Checkbox id="fleetCovered" label="ঢাকা আছে (কাভার্ড)" checked={values.covered} disabled={values.type === "covered_van"} onChange={(e) => set({ covered: e.target.checked })} />
        <Checkbox id="fleetRepair" label="এখন বন্ধ (নষ্ট, ওয়ার্কশপে বা অন্য কারণে)" checked={values.status === "repair"} onChange={(e) => set({ status: e.target.checked ? "repair" : "active" })} />
      </div>
      <p className="text-xs text-muted">গাড়ির নম্বর আর চালকের ফোন গ্রাহক দেখেন না। চালকের ফোন দিলে বুকিংয়ে চালককে WhatsApp এ কাজ পাঠাতে পারবেন।</p>
      <div data-form-actions className="sticky bottom-0 z-20 -mx-4 -mb-5 flex justify-end gap-3 border-t border-border bg-canvas/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <Button variant="secondary" onClick={close}>
          বাতিল
        </Button>
        <Button type="submit" isLoading={isAdding || isUpdating} disabled={isUploading} className="flex-1 sm:flex-none">
          {vehicle ? "সেভ করুন" : "গাড়ি যোগ করুন"}
        </Button>
      </div>
    </form>
  );
};

// একটা গাড়ির card — ছবি, ধরন, চালক; উপরেই চালু/মেরামতে, বদলান আর সরান
const VehicleCard = ({ vehicle, profile, onEdit, onRemove }) => {
  const [setStatus, { isLoading }] = useSetVehicleStatusMutation();
  const isRepair = vehicle.status === "repair";
  const isLocked = vehicle.isOverLimit;
  const garage = profile.garages.find(({ _id }) => _id === vehicle.garage);

  const toggle = async () => {
    try {
      const result = await setStatus({ id: vehicle._id, status: isRepair ? "active" : "repair" }).unwrap();
      const jobs = result.data?.upcomingJobs ?? 0;
      if (jobs > 0) toast.warning(`বন্ধ করেছেন — এই গাড়ি ${toBanglaNumber(jobs)}টা সামনের কাজে বসানো, বুকিং পাতায় অন্য গাড়ি বসান`, { duration: 8000 });
      else toast.success(isRepair ? "গাড়ি চালু হয়েছে" : "গাড়ি এখন বন্ধ");
    } catch (err) {
      toast.error(getErrorMessage(err, "হয়নি।"));
    }
  };

  return (
    <li data-fleet-card={vehicle._id} data-status={vehicle.status} data-over-limit={isLocked || undefined} className={cn("flex flex-col overflow-hidden rounded-2xl border bg-surface shadow-card", isLocked ? "border-dashed border-border" : isRepair ? "border-warning/50" : "border-border")}>
      <div className="relative aspect-16/9 bg-primary-soft">
        {vehicle.photo?.url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={vehicle.photo.url.replace("/upload/", "/upload/c_fill,w_480,h_270,q_auto,f_auto/")} alt={typeName(vehicle.type)} loading="lazy" className={cn("h-full w-full object-cover", isLocked && "opacity-50 grayscale")} />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-primary/60">
            <Truck className="h-10 w-10" aria-hidden="true" />
          </span>
        )}
        {isLocked && (
          <span data-fleet-locked className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-md bg-foreground/80 px-2 py-0.5 text-xs font-bold text-background">
            <Lock className="h-3 w-3" aria-hidden="true" />
            package এর বাইরে
          </span>
        )}
        <span className={cn("absolute top-2 left-2 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold", isRepair ? "bg-warning text-white" : "bg-success text-white")}>
          {isRepair ? <Wrench className="h-3.5 w-3.5" aria-hidden="true" /> : <Truck className="h-3.5 w-3.5" aria-hidden="true" />}
          {isRepair ? "এখন বন্ধ" : "চালু"}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <p className="font-bold">
          {typeName(vehicle.type)}
          {vehicle.tons ? <span className="font-medium text-muted"> · {toBanglaNumber(vehicle.tons)} টন</span> : null}
        </p>
        <p className="text-xs text-muted">
          {[vehicle.covered && "কাভার্ড", vehicle.driverName || "চালকের নাম নেই", garage && garage.areaName].filter(Boolean).join(" · ")}
        </p>
        {isLocked ? (
          <Link href="/vehicle/plan" className="mt-1 rounded-lg bg-background px-2.5 py-1.5 text-xs font-medium text-muted hover:text-primary">
            Free package এ ১টা গাড়ি কাজ পায় — Pro নিলে এটাও খোঁজায় আসবে আর অনুরোধ পাবে।
          </Link>
        ) : (
          !vehicle.photo?.url && <p className="text-xs font-medium text-warning-foreground">ছবি নেই — ছবি দিলে ভরসা বাড়ে</p>
        )}
      </div>
      <div className="flex items-center gap-2 border-t border-border p-2">
        <button type="button" data-fleet-toggle disabled={isLoading} onClick={toggle} className={cn("inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors disabled:opacity-60", isRepair ? "bg-success-soft text-success-foreground hover:bg-success-soft/70" : "bg-warning-soft text-warning-foreground hover:bg-warning-soft/70")}>
          {isRepair ? "চালু করুন" : "বন্ধ করুন"}
        </button>
        <button type="button" data-fleet-edit onClick={() => onEdit(vehicle)} aria-label="বদলান" className="flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-primary-soft hover:text-primary">
          <Pencil className="h-4 w-4" aria-hidden="true" />
        </button>
        {profile.vehicles.length > 1 && (
          <button type="button" data-fleet-remove onClick={() => onRemove(vehicle)} aria-label="সরান" className="flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-danger-soft hover:text-danger">
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </li>
  );
};

// গাড়ির তালিকা — card, উপরে মোট/চালু/মেরামতে, খোঁজা আর বাছাই (অনেক গাড়ির কোম্পানির জন্য); যোগ আর বদল drawer এ
const FleetManager = ({ profile }) => {
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [removeVehicle, { isLoading: isRemoving }] = useRemoveVehicleMutation();
  const limit = LIMITS[profile.kind].vehicles;
  const planLimit = profile.vehicleLimit ?? null;
  const locked = profile.vehicles.filter(({ isOverLimit }) => isOverLimit).length;
  const active = profile.vehicles.filter(({ status }) => status === "active").length;
  const repair = profile.vehicles.length - active;
  const needle = query.trim().toLowerCase();
  const shown = profile.vehicles
    .filter(({ status }) => filter === "all" || status === filter)
    .filter((vehicle) => !needle || [typeName(vehicle.type), vehicle.driverName, vehicle.regNo].some((text) => text?.toLowerCase().includes(needle)));

  const handleRemove = async () => {
    try {
      await removeVehicle(removing._id).unwrap();
      toast.success("গাড়ি সরানো হয়েছে");
      setRemoving(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "সরানো যায়নি।"));
      setRemoving(null);
    }
  };

  return (
    <div data-fleet className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-3 shadow-card @2xl:flex-row @2xl:items-center">
        <p data-fleet-count className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <span className="font-bold">মোট {toBanglaNumber(profile.vehicles.length)}টা</span>
          <span className="text-success-foreground">চালু {toBanglaNumber(active)}</span>
          <span className={repair ? "text-warning-foreground" : "text-muted"}>বন্ধ {toBanglaNumber(repair)}</span>
          <span data-fleet-plan className="text-xs text-muted">{planLimit === null ? "এই package এ গাড়ি সীমাহীন" : `এই package এ ${toBanglaNumber(planLimit)}টা গাড়ি কাজ পায়`}</span>
        </p>
        <div className="flex flex-1 flex-wrap items-center gap-2 @2xl:justify-end">
          {profile.vehicles.length > 4 && (
            <>
              <label className="relative min-w-0 flex-1 @2xl:max-w-56">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
                <input type="search" data-fleet-search value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ধরন, চালক বা নম্বর" aria-label="গাড়ি খুঁজুন" className="min-h-10 w-full rounded-md border border-input bg-surface pr-3 pl-9 text-sm" />
              </label>
              <div role="group" aria-label="বাছাই" className="flex rounded-lg bg-background p-0.5">
                {FILTERS.map(({ value, label }) => (
                  <button key={value} type="button" aria-pressed={filter === value} data-fleet-filter={value} onClick={() => setFilter(value)} className={cn("min-h-9 rounded-md px-3 text-xs font-semibold", filter === value ? "bg-primary text-primary-foreground" : "text-muted hover:text-primary")}>
                    {label}
                  </button>
                ))}
              </div>
            </>
          )}
          {profile.vehicles.length < limit && (
            <Button size="sm" data-fleet-add onClick={() => setEditing("new")}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              গাড়ি যোগ করুন
            </Button>
          )}
        </div>
      </div>

      {locked > 0 && (
        <Link href="/vehicle/plan" data-fleet-upgrade className="flex items-center gap-2 rounded-xl border border-warning/30 bg-warning-soft/60 px-3 py-2.5 text-sm text-warning-foreground hover:border-warning/60">
          <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="min-w-0 flex-1">
            {toBanglaNumber(locked)}টা গাড়ি package এর বাইরে — খোঁজায় আসে না, অনুরোধ পায় না। Pro তে সব গাড়ি চালু হবে।
          </span>
        </Link>
      )}

      {shown.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border bg-surface/70 px-4 py-10 text-center text-sm text-muted">এখানে কোনো গাড়ি নেই — অন্য বাছাই দেখুন।</p>
      ) : (
        <ul data-fleet-list className="grid grid-cols-1 gap-3 @xl:grid-cols-2 @4xl:grid-cols-3">
          {shown.map((vehicle) => (
            <VehicleCard key={vehicle._id} vehicle={vehicle} profile={profile} onEdit={setEditing} onRemove={setRemoving} />
          ))}
        </ul>
      )}
      <p className="text-xs text-muted">বন্ধ গাড়ি খোঁজায় আর নতুন অনুরোধে গোনা হয় না — ঠিক হলে “চালু করুন” চাপুন। গাড়ির নম্বর আর চালকের ফোন শুধু আপনি দেখেন।</p>

      {editing && (
        <Drawer title={editing === "new" ? "গাড়ি যোগ করুন" : "গাড়ি বদলান"} subtitle={editing === "new" ? "নতুন গাড়ি" : typeName(editing.type)} size="md" onClose={() => setEditing(null)}>
          <VehicleForm vehicle={editing === "new" ? null : editing} profile={profile} />
        </Drawer>
      )}
      {removing && <ConfirmDialog title="গাড়ি সরাবেন?" message={`${typeName(removing.type)}${removing.driverName ? ` (${removing.driverName})` : ""} তালিকা থেকে সরে যাবে। সামনের কাজে বসানো থাকলে সরানো যাবে না।`} confirmLabel="সরান" isLoading={isRemoving} onConfirm={handleRemove} onClose={() => setRemoving(null)} />}
    </div>
  );
};

export default FleetManager;
