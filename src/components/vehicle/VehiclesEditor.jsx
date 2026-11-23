"use client";

import { Plus, Trash2 } from "lucide-react";
import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import { cn } from "@/lib/cn";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { LIMITS, VEHICLE_TYPES } from "@/lib/vehicleOptions";

export const emptyVehicle = () => ({ key: Math.random().toString(36).slice(2), type: "", tons: "", covered: false, regNo: "", status: "active", driverName: "", driverPhone: "", garage: "" });

// গাড়ির তালিকা — একক মালিক ৫টা, কোম্পানি ২০০টা; নম্বর আর চালকের ফোন শুধু নিজে দেখেন
const VehiclesEditor = ({ vehicles, onChange, kind, garages = [], showStatus = false, error }) => {
  const limit = LIMITS[kind].vehicles;
  const savedGarages = garages.filter(({ _id }) => _id);

  const update = (key, field, value) =>
    onChange((current) => current.map((vehicle) => (vehicle.key === key ? { ...vehicle, [field]: value, ...(field === "type" && value === "covered_van" ? { covered: true } : {}) } : vehicle)));
  const remove = (key) => onChange((current) => current.filter((vehicle) => vehicle.key !== key));

  return (
    <div data-vehicles-editor className="flex flex-col gap-3">
      {vehicles.map((vehicle, index) => (
        <div key={vehicle.key} data-vehicle-row={index} className={cn("flex flex-col gap-3 rounded-xl border p-3", vehicle.status === "repair" ? "border-warning/50 bg-warning-soft/40" : "border-border bg-background/50")}>
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold">গাড়ি {toBanglaNumber(index + 1)}</p>
            {vehicles.length > 1 && (
              <button type="button" onClick={() => remove(vehicle.key)} aria-label={`গাড়ি ${toBanglaNumber(index + 1)} সরান`} className="flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-danger-soft hover:text-danger">
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Select id={`vehicleType-${index}`} label="ধরন" placeholder="বাছুন" options={VEHICLE_TYPES.map(({ key, name }) => ({ value: key, label: name }))} value={vehicle.type} onChange={(e) => update(vehicle.key, "type", e.target.value)} />
            <Input id={`vehicleTons-${index}`} type="number" inputMode="decimal" min="0" max="60" step="0.5" label="কত টন (ঐচ্ছিক)" value={vehicle.tons} onChange={(e) => update(vehicle.key, "tons", e.target.value)} />
            <Input id={`vehicleReg-${index}`} label="গাড়ির নম্বর (ঐচ্ছিক, গোপন)" placeholder="ঢাকা মেট্রো ন-১২-৩৪৫৬" value={vehicle.regNo} onChange={(e) => update(vehicle.key, "regNo", e.target.value)} />
            {kind === "company" && savedGarages.length > 1 && (
              <Select id={`vehicleGarage-${index}`} label="কোন গ্যারেজে থাকে" options={[{ value: "", label: "যেকোনো" }, ...savedGarages.map(({ _id, areaName, district }) => ({ value: _id, label: `${areaName} · ${district}` }))]} value={vehicle.garage} onChange={(e) => update(vehicle.key, "garage", e.target.value)} />
            )}
            {kind === "company" && (
              <>
                <Input id={`vehicleDriver-${index}`} label="চালকের নাম (ঐচ্ছিক)" value={vehicle.driverName} onChange={(e) => update(vehicle.key, "driverName", e.target.value)} />
                <Input id={`vehicleDriverPhone-${index}`} type="tel" inputMode="tel" label="চালকের মোবাইল (ঐচ্ছিক)" placeholder="01XXXXXXXXX" value={vehicle.driverPhone} onChange={(e) => update(vehicle.key, "driverPhone", e.target.value)} />
              </>
            )}
          </div>
          <div className="flex flex-wrap gap-x-5">
            <Checkbox id={`vehicleCovered-${index}`} label="ঢাকা আছে (কাভার্ড)" checked={vehicle.covered} disabled={vehicle.type === "covered_van"} onChange={(e) => update(vehicle.key, "covered", e.target.checked)} />
            {showStatus && <Checkbox id={`vehicleRepair-${index}`} label="এখন মেরামতে" checked={vehicle.status === "repair"} onChange={(e) => update(vehicle.key, "status", e.target.checked ? "repair" : "active")} />}
          </div>
        </div>
      ))}
      {error && <p className="text-sm text-danger">{error}</p>}
      {vehicles.length < limit && (
        <Button type="button" variant="outline" data-add-vehicle onClick={() => onChange((current) => [...current, emptyVehicle()])} className="w-full sm:w-fit">
          <Plus className="h-4 w-4" aria-hidden="true" />
          আরেকটা গাড়ি যোগ করুন
        </Button>
      )}
      <p className="text-xs text-muted">
        গাড়ির নম্বর আর চালকের ফোন গ্রাহক দেখেন না — শুধু যাচাইয়ের জন্য। সর্বোচ্চ {toBanglaNumber(limit)}টা গাড়ি।
      </p>
    </div>
  );
};

export default VehiclesEditor;
