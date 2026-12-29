"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Building2, Check, MapPin, Star, Truck, UserRound } from "lucide-react";
import { toast } from "sonner";
import { MistriAvatar } from "@/components/mistri/MistriCard";
import { Panel, Stepper } from "@/components/provider/FormParts";
import GaragesEditor, { emptyGarage } from "@/components/vehicle/GaragesEditor";
import VehiclesEditor, { emptyVehicle } from "@/components/vehicle/VehiclesEditor";
import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import Input from "@/components/ui/Input";
import MultiImageUpload from "@/components/ui/MultiImageUpload";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import { cn } from "@/lib/cn";
import { DISTRICT_OPTIONS } from "@/lib/districts";
import { formatMoney } from "@/lib/formatMoney";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { WEEK_DAYS, toInputTime } from "@/lib/mistriOptions";
import { DESTINATION_MODES, VEHICLE_SERVICES, reachText, vehicleTypesText } from "@/lib/vehicleOptions";
import { useSaveVehicleProfileMutation } from "@/redux/features/vehicle/vehicleApi";

const STEPS = ["আপনি ও আপনার সেবা", "আপনার গাড়ি", "কোথা থেকে কাজ নেন"];
const PHONE = /^01[3-9]\d{8}$/;
const cleanPhone = (value) => String(value ?? "").replace(/[\s-]/g, "");

const initialOf = (profile, account) => ({
  kind: profile?.kind ?? "individual",
  name: profile?.name ?? account?.name ?? "",
  contactName: profile?.contactName ?? "",
  tradeLicense: profile?.tradeLicense ?? "",
  phone: profile?.phone ?? account?.phone ?? "",
  whatsapp: profile?.whatsapp ?? "",
  services: profile?.services ?? [],
  destMode: profile?.destination?.mode ?? "own",
  destDistricts: profile?.destination?.districts ?? [],
  startingPrice: profile?.startingPrice ?? "",
  allDay: profile?.hours?.allDay ?? false,
  from: toInputTime(profile?.hours?.from),
  to: toInputTime(profile?.hours?.to),
  offDays: profile?.hours?.offDays ?? [],
  experienceYears: profile?.experienceYears ?? "",
  about: profile?.about ?? "",
  notifyCap: profile?.notifyCap ?? "mid",
});

const garagesOf = (profile) =>
  profile?.garages?.length
    ? profile.garages.map((garage) => ({ key: garage._id, _id: garage._id, district: garage.district, place: { label: garage.areaName, lat: garage.location.coordinates[1], lng: garage.location.coordinates[0] }, areaName: garage.areaName, reachKm: garage.reachKm }))
    : [emptyGarage()];

const vehiclesOf = (profile) =>
  profile?.vehicles?.length
    ? profile.vehicles.map((vehicle) => ({ key: vehicle._id, _id: vehicle._id, type: vehicle.type, tons: vehicle.tons ?? "", covered: vehicle.covered, regNo: vehicle.regNo ?? "", status: vehicle.status, driverName: vehicle.driverName ?? "", driverPhone: vehicle.driverPhone ?? "", garage: vehicle.garage ?? "" }))
    : [emptyVehicle()];

// একক মালিক নাকি কোম্পানি — প্রথমবারেই বাছা, পরে বদলায় না
const KindChoice = ({ value, onChange }) => (
  <div role="radiogroup" aria-label="আপনি কে" className="grid gap-2 sm:grid-cols-2">
    {[
      { key: "individual", title: "একক মালিক", hint: "নিজের ১–৩টা গাড়ি, নিজে চালাই বা চালক আছে", icon: UserRound },
      { key: "company", title: "কোম্পানি / ফ্লিট", hint: "অনেক গাড়ি, কয়েকটা গ্যারেজ, অফিস থেকে চলে", icon: Building2 },
    ].map(({ key, title, hint, icon: Icon }) => (
      <button key={key} type="button" role="radio" aria-checked={value === key} data-kind={key} onClick={() => onChange(key)} className={cn("flex items-start gap-3 rounded-xl border p-3 text-left transition-colors", value === key ? "border-primary bg-primary-soft ring-1 ring-primary" : "border-border bg-surface hover:border-primary")}>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface text-primary">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <span className="block font-semibold">{title}</span>
          <span className="block text-xs text-muted">{hint}</span>
        </span>
      </button>
    ))}
  </div>
);

// লিখতে লিখতে — গ্রাহক খোঁজার তালিকায় যেমন দেখবেন
const VehiclePreview = ({ values, photo, vehicles, garages }) => {
  const shownName = values.name.trim() || (values.kind === "company" ? "কোম্পানির নাম" : "আপনার নাম");
  const types = vehicleTypesText(vehicles.filter(({ type }) => type));
  const places = garages.filter(({ areaName }) => areaName.trim());
  return (
    <div data-vehicle-preview className="flex flex-col gap-2">
      <p className="text-xs font-semibold tracking-wide text-muted uppercase">গ্রাহক আপনাকে যেমন দেখবেন</p>
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card">
        <div className="flex items-start gap-3">
          <MistriAvatar photo={photo} name={shownName} size="h-14 w-14 text-lg" />
          <div className="min-w-0 flex-1">
            <p className="font-bold wrap-break-word">{shownName}</p>
            <p className="text-xs text-muted">{values.kind === "company" ? `কোম্পানি · ${vehicles.filter(({ status }) => status !== "repair").length}টা গাড়ি` : "একক মালিক"}</p>
          </div>
        </div>
        <p className="flex items-start gap-1.5 text-sm">
          <Truck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span className="wrap-break-word">{types || "কোন গাড়ি"}</span>
        </p>
        <div className="flex flex-col gap-1 text-xs text-muted">
          <span className="flex items-start gap-1.5">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="wrap-break-word">{places.length ? places.map(({ areaName, reachKm }) => `${areaName} (${reachText(reachKm)})`).join(" · ") : "কোথা থেকে কাজ নেন"}</span>
          </span>
          <span className="flex items-center gap-1">
            <Star className="h-3.5 w-3.5 text-warning" aria-hidden="true" />
            নতুন
          </span>
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-border pt-3 text-sm">
          <span>{values.startingPrice !== "" ? `${formatMoney(Number(values.startingPrice))} থেকে` : "দাম ফোনে জানাবেন"}</span>
          <span className="rounded-lg bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">Call</span>
        </div>
      </div>
    </div>
  );
};

// গাড়িওয়ালার প্রোফাইল — setup এ তিন ধাপে আবশ্যিক ঘর; প্রোফাইল পাতায় দুই tab: section "profile" (তথ্য, ছবি, সময়, দাম) বা "area" (গ্যারেজ, গন্তব্য)
// গাড়ি প্রোফাইল পাতার আলাদা tab এ (একটা একটা করে) — তাই এখানে শুধু setup এ
const VehicleProfileForm = ({ profile, account, isSetup = false, section = "profile", onSaved }) => {
  const [step, setStep] = useState(1);
  const [values, setValues] = useState(() => initialOf(profile, account));
  const [garages, setGarages] = useState(() => garagesOf(profile));
  const [vehicles, setVehicles] = useState(() => vehiclesOf(profile));
  const [photo, setPhoto] = useState(profile?.photo ? [profile.photo] : []);
  const [isUploading, setIsUploading] = useState(false);
  const [errors, setErrors] = useState({});
  const [saveProfile, { isLoading }] = useSaveVehicleProfileMutation();
  const isCompany = values.kind === "company";

  const set = (patch) => setValues((prev) => ({ ...prev, ...patch }));
  const change = (field) => (e) => {
    set({ [field]: e.target.value });
    setErrors(({ [field]: removed, ...rest }) => rest);
  };
  const toggleService = (key) => set({ services: values.services.includes(key) ? values.services.filter((item) => item !== key) : [...values.services, key] });
  const toggleDay = (day) => set({ offDays: values.offDays.includes(day) ? values.offDays.filter((item) => item !== day) : [...values.offDays, day] });

  // যে ধাপ দেখা যাচ্ছে শুধু সেটুকু যাচাই — প্রোফাইল পাতায় সব
  const validate = (part) => {
    const next = {};
    if (!part || part === 1) {
      if (!values.name.trim()) next.name = isCompany ? "কোম্পানির নাম লিখুন" : "নাম লিখুন";
      if (!PHONE.test(cleanPhone(values.phone))) next.phone = "সঠিক মোবাইল নম্বর লিখুন";
      if (values.whatsapp && !PHONE.test(cleanPhone(values.whatsapp))) next.whatsapp = "সঠিক নম্বর লিখুন";
      if (values.services.length === 0) next.services = "কী সেবা দেন — অন্তত একটা বাছুন";
    }
    if (!part || part === 2) {
      if (vehicles.some(({ type }) => !type)) next.vehicles = "প্রতিটা গাড়ির ধরন বাছুন";
      if (vehicles.some(({ driverPhone }) => driverPhone && !PHONE.test(cleanPhone(driverPhone)))) next.vehicles = "চালকের মোবাইল নম্বর ঠিক নয়";
    }
    if (!part || part === 3) {
      if (garages.some(({ district }) => !district)) next.garages = "প্রতিটার জেলা বাছুন";
      else if (garages.some(({ place }) => !place.lat)) next.garages = "গাড়ি কোথায় থাকে — তালিকা থেকে জায়গা বাছুন, বা আমার লোকেশন চাপুন";
      else if (garages.some(({ areaName }) => !areaName.trim())) next.garages = "জায়গার নাম লিখুন";
      if (values.destMode === "some" && values.destDistricts.length === 0) next.dest = "কোন কোন জেলায় যান — বাছুন";
    }
    if (!part && !values.allDay && Boolean(values.from) !== Boolean(values.to)) next.hours = "কখন থেকে আর কখন পর্যন্ত — দুটোই দিন";
    setErrors(next);
    if (Object.keys(next).length > 0) toast.error(Object.values(next)[0]);
    return Object.keys(next).length === 0;
  };

  const goTo = (next) => {
    setStep(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const save = async () => {
    try {
      const { data } = await saveProfile({
        kind: values.kind,
        name: values.name,
        contactName: values.contactName,
        tradeLicense: values.tradeLicense,
        phone: values.phone,
        whatsapp: values.whatsapp,
        services: values.services,
        garages: garages.map(({ _id, district, place, areaName, reachKm }) => ({ _id, district, areaName, lat: place.lat, lng: place.lng, reachKm })),
        destination: { mode: values.destMode, districts: values.destDistricts },
        ...(isSetup
          ? { vehicles: vehicles.map(({ _id, type, tons, covered, regNo, status, driverName, driverPhone, garage }) => ({ _id, type, tons: tons === "" ? null : Number(tons), covered, regNo, status, driverName, driverPhone, garage: garage || null })) }
          : {
              photo: photo[0] ?? null,
              startingPrice: values.startingPrice === "" ? null : Number(values.startingPrice),
              hours: values.allDay ? { allDay: true, offDays: values.offDays } : { from: values.from || null, to: values.to || null, offDays: values.offDays },
              experienceYears: values.experienceYears === "" ? null : Number(values.experienceYears),
              about: values.about,
              notifyCap: values.notifyCap,
            }),
      }).unwrap();
      toast.success(isSetup ? "প্রোফাইল চালু হয়েছে — এখন গ্রাহক আপনাকে খুঁজে পাবেন" : "প্রোফাইল সেভ হয়েছে");
      onSaved?.(data);
    } catch (err) {
      toast.error(getErrorMessage(err, "সেভ হয়নি। আবার চেষ্টা করুন।"));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSetup && step < STEPS.length) {
      if (validate(step)) goTo(step + 1);
      return;
    }
    if (validate(isSetup ? step : undefined)) save();
  };

  // setup এ ধাপ ধরে; প্রোফাইল পাতায় tab ধরে (গাড়ির ধাপ শুধু setup এ)
  const shows = (part) => (isSetup ? step === part : (part === 1 && section === "profile") || (part === 3 && section === "area"));
  const showsExtra = !isSetup && section === "profile";
  const preview = <VehiclePreview values={values} photo={photo[0]?.url} vehicles={vehicles} garages={garages} />;

  return (
    <div className={cn("grid gap-6", isSetup ? "lg:grid-cols-[minmax(0,1fr)_18.5rem] lg:items-start" : "xl:grid-cols-[minmax(0,1fr)_18.5rem] xl:items-start")}>
      <form data-vehicle-form data-step={isSetup ? step : undefined} onSubmit={handleSubmit} noValidate className="flex min-w-0 flex-col gap-4">
        {isSetup && <Stepper steps={STEPS} step={step} />}

        {shows(1) && (
          <>
            {isSetup && (
              <Panel title="আপনি কে?" hint="কোম্পানি হলে কয়েকটা গ্যারেজ আর চালকের নাম দিতে পারবেন।">
                <KindChoice value={values.kind} onChange={(kind) => set({ kind })} />
              </Panel>
            )}
            <Panel title={isCompany ? "কোম্পানির তথ্য" : "আপনার তথ্য"} hint="গ্রাহক এই নাম দেখবেন আর এই নম্বরে ফোন করবেন।">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input id="vehicleName" label={isCompany ? "কোম্পানির নাম" : "নাম"} value={values.name} onChange={change("name")} error={errors.name} className="sm:col-span-2" />
                {isCompany && <Input id="vehicleContact" label="যোগাযোগের মানুষের নাম (ঐচ্ছিক)" value={values.contactName} onChange={change("contactName")} />}
                {isCompany && <Input id="vehicleLicense" label="ট্রেড লাইসেন্স নম্বর (ঐচ্ছিক, গোপন)" value={values.tradeLicense} onChange={change("tradeLicense")} />}
                <Input id="vehiclePhone" type="tel" inputMode="tel" label="মোবাইল নম্বর" placeholder="01XXXXXXXXX" value={values.phone} onChange={change("phone")} error={errors.phone} />
                <Input id="vehicleWhatsapp" type="tel" inputMode="tel" label="WhatsApp (আলাদা হলে)" placeholder="না দিলে উপরের নম্বর" value={values.whatsapp} onChange={change("whatsapp")} error={errors.whatsapp} />
              </div>
            </Panel>
            <Panel title="কী সেবা দেন" hint="যা যা পারেন সব বাছুন।">
              <div data-services className="flex flex-wrap gap-2">
                {VEHICLE_SERVICES.map(({ key, name }) => {
                  const isPicked = values.services.includes(key);
                  return (
                    <button key={key} type="button" aria-pressed={isPicked} data-service={key} onClick={() => toggleService(key)} className={cn("inline-flex min-h-11 items-center gap-2 rounded-xl border px-3 text-sm font-semibold transition-colors md:min-h-10", isPicked ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface hover:border-primary hover:bg-primary-soft")}>
                      {isPicked && <Check className="h-4 w-4" aria-hidden="true" />}
                      {name}
                    </button>
                  );
                })}
              </div>
              {errors.services && <p className="text-sm text-danger">{errors.services}</p>}
            </Panel>
          </>
        )}

        {shows(2) && (
          <Panel title="আপনার গাড়ি" hint={isCompany ? "সব গাড়ি যোগ করুন — কোনোটা এখন বন্ধ থাকলে চিহ্ন দিন, খোঁজায় গোনা হবে না।" : "আপনার গাড়ি — একাধিক থাকলে সব যোগ করুন।"}>
            <VehiclesEditor vehicles={vehicles} onChange={setVehicles} kind={values.kind} garages={garagesOf(profile).filter(({ _id }) => _id)} showStatus={!isSetup} error={errors.vehicles} />
          </Panel>
        )}

        {shows(3) && (
          <>
            <Panel title="কোথা থেকে কাজ নেন?" hint={isCompany ? "প্রতিটা গ্যারেজ — কোন জেলায়, ঠিক কোথায়, আর মাল তুলতে কত দূর যান।" : "৩টা জেলা পর্যন্ত — প্রতিটায় গাড়ি কোথায় থাকে আর কত দূর যান।"}>
              <GaragesEditor garages={garages} onChange={setGarages} kind={values.kind} error={errors.garages} />
            </Panel>
            <Panel title="মাল নিয়ে কোথায় যান?" hint="অন্য জেলায় শিফটিংয়ের অনুরোধ শুধু তখনই পাবেন।">
              <div className="flex flex-col gap-2" role="radiogroup" aria-label="মাল নিয়ে কোথায় যান">
                {DESTINATION_MODES.map(({ value, label }) => (
                  <label key={value} data-dest={value} className={cn("flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-3 text-sm", values.destMode === value ? "border-primary bg-primary-soft font-semibold" : "border-border")}>
                    <input type="radio" name="destMode" checked={values.destMode === value} onChange={() => set({ destMode: value })} className="h-4 w-4 accent-primary" />
                    {label}
                  </label>
                ))}
              </div>
              {values.destMode === "some" && (
                <div className="flex flex-col gap-2">
                  <Select id="destAdd" label="জেলা যোগ করুন" placeholder="বাছুন" options={DISTRICT_OPTIONS.filter(({ value }) => !values.destDistricts.includes(value))} value="" onChange={(e) => e.target.value && set({ destDistricts: [...values.destDistricts, e.target.value] })} />
                  <div className="flex flex-wrap gap-2">
                    {values.destDistricts.map((district) => (
                      <button key={district} type="button" onClick={() => set({ destDistricts: values.destDistricts.filter((item) => item !== district) })} className="rounded-full bg-primary-soft px-3 py-1.5 text-sm font-medium text-primary">
                        {district} ✕
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {errors.dest && <p className="text-sm text-danger">{errors.dest}</p>}
            </Panel>
          </>
        )}

        {showsExtra && (
          <>
            <Panel title={isCompany ? "লোগো" : "আপনার ছবি"} hint="ছবি থাকলে গ্রাহক বেশি বিশ্বাস করেন।">
              <MultiImageUpload target="vehicle" photos={photo} onChange={setPhoto} onBusyChange={setIsUploading} max={1} hasCover={false} />
            </Panel>
            <Panel title="কাজের সময়">
              <Checkbox id="vehicleAllDay" label="২৪ ঘণ্টা কাজ করি" checked={values.allDay} onChange={(e) => set({ allDay: e.target.checked })} />
              {!values.allDay && (
                <div className="grid grid-cols-2 gap-4 sm:max-w-md">
                  <Input id="vehicleFrom" type="time" label="কখন থেকে" value={values.from} onChange={change("from")} />
                  <Input id="vehicleTo" type="time" label="কখন পর্যন্ত" value={values.to} onChange={change("to")} />
                </div>
              )}
              {errors.hours && <p className="text-sm text-danger">{errors.hours}</p>}
              <p className="text-sm font-medium">কোন দিন বন্ধ</p>
              <div className="flex flex-wrap gap-2">
                {WEEK_DAYS.map((day, index) => (
                  <button key={day} type="button" aria-pressed={values.offDays.includes(index)} onClick={() => toggleDay(index)} className={`min-h-11 rounded-xl border px-3 text-sm font-semibold md:min-h-9 ${values.offDays.includes(index) ? "border-danger bg-danger-soft text-danger-foreground" : "border-border bg-surface"}`}>
                    {day}
                  </button>
                ))}
              </div>
            </Panel>
            <Panel title="দিনে কতগুলো অনুরোধ চান?" hint="এর বেশি হলে সেদিন আর নোটিশ আসবে না — পালা অন্যের কাছে যায়। রাত ১১টা থেকে সকাল ৭টা কোনো নোটিশ নয়, আর ব্যস্ত দিলেও নয়।">
              <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="দিনে কতগুলো অনুরোধ">
                {[["low", "অল্প", "৫টা"], ["mid", "মাঝারি", "১৫টা"], ["high", "বেশি", "৩০টা"]].map(([key, label, hint]) => (
                  <button key={key} type="button" role="radio" aria-checked={values.notifyCap === key} data-notify-cap={key} onClick={() => set({ notifyCap: key })} className={cn("flex min-h-12 flex-col items-center justify-center rounded-xl border px-2 text-sm font-semibold", values.notifyCap === key ? "border-primary bg-primary-soft ring-1 ring-primary" : "border-border bg-surface hover:border-primary")}>
                    {label}
                    <span className="text-xs font-normal text-muted">{hint}</span>
                  </button>
                ))}
              </div>
              {isCompany && <p className="text-xs text-muted">কোম্পানির জন্য — চালু গাড়ি × ৫টা পর্যন্ত (সর্বোচ্চ ১০০), যেটা বেশি।</p>}
            </Panel>
            <Panel title="অভিজ্ঞতা ও দাম">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input id="vehicleExperience" type="number" inputMode="numeric" min="0" max="60" label="কত বছরের অভিজ্ঞতা" value={values.experienceYears} onChange={change("experienceYears")} />
                <Input id="vehiclePrice" type="number" inputMode="numeric" min="0" label="শুরুর দাম (৳, ঐচ্ছিক)" placeholder="যেমন: 2500" value={values.startingPrice} onChange={change("startingPrice")} />
              </div>
              <Textarea id="vehicleAbout" label="নিজের সম্পর্কে (২–৩ লাইন)" rows={3} maxLength={500} placeholder="যেমন: ৮ বছর ধরে ঢাকায় বাসা বদলের কাজ করি। নিজের লোক দিয়ে মাল তুলি, প্যাকিং করি।" value={values.about} onChange={change("about")} />
            </Panel>
          </>
        )}

        {isSetup && step === STEPS.length && <div className="lg:hidden">{preview}</div>}
        {!isSetup && <div className="xl:hidden">{preview}</div>}

        {/* ফোনে নিচে আটকে থাকে — প্রোফাইল পাতায় নিচের menu র উপরে */}
        <div data-form-actions className={cn("sticky z-20 -mx-4 flex gap-3 border-t border-border bg-surface/95 px-4 py-3 backdrop-blur sm:static sm:mx-0 sm:justify-end sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none", isSetup ? "bottom-0" : "bottom-[calc(4rem+env(safe-area-inset-bottom))] md:bottom-0")}>
          {isSetup && step > 1 && (
            <Button type="button" variant="outline" size="lg" onClick={() => goTo(step - 1)}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              পেছনে
            </Button>
          )}
          <Button type="submit" size="lg" isLoading={isLoading} disabled={isUploading} className="flex-1 sm:flex-none">
            {isSetup && step < STEPS.length ? (
              <>
                পরের ধাপ
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            ) : isSetup ? (
              "প্রোফাইল চালু করুন"
            ) : (
              "সেভ করুন"
            )}
          </Button>
        </div>
      </form>

      <aside className={cn("hidden", isSetup ? "lg:sticky lg:top-20 lg:block" : "xl:sticky xl:top-20 xl:block")}>{preview}</aside>
    </div>
  );
};

export default VehicleProfileForm;
