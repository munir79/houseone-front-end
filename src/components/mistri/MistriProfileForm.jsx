"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, MapPin, Star } from "lucide-react";
import { toast } from "sonner";
import { MistriAvatar } from "@/components/mistri/MistriCard";
import ServiceAreaPicker from "@/components/mistri/ServiceAreaPicker";
import WorkTypePicker from "@/components/mistri/WorkTypePicker";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Checkbox from "@/components/ui/Checkbox";
import Input from "@/components/ui/Input";
import MultiImageUpload from "@/components/ui/MultiImageUpload";
import Textarea from "@/components/ui/Textarea";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/formatMoney";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { WEEK_DAYS, radiusLabel, toInputTime, workNames } from "@/lib/mistriOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useSaveMistriProfileMutation } from "@/redux/features/mistri/mistriApi";

const PHONE = /^01[3-9]\d{8}$/;
const STEPS = ["আপনি ও আপনার কাজ", "কোথায় সেবা দেবেন"];

const initialOf = (profile, account) => ({
  name: profile?.name ?? account?.name ?? "",
  phone: profile?.phone ?? account?.phone ?? "",
  whatsapp: profile?.whatsapp ?? "",
  district: profile?.district ?? "",
  radiusKm: profile?.radiusKm ?? 5,
  allDay: profile?.hours?.allDay ?? false,
  from: toInputTime(profile?.hours?.from),
  to: toInputTime(profile?.hours?.to),
  offDays: profile?.hours?.offDays ?? [],
  experienceYears: profile?.experienceYears ?? "",
  about: profile?.about ?? "",
  visitCharge: profile?.visitCharge ?? "",
  teamSize: profile?.teamSize ?? "",
});

const areasOf = (profile) => (profile?.areas ?? []).map(({ name, location }) => ({ name, lat: location.coordinates[1], lng: location.coordinates[0] }));
const cleanPhone = (value) => value.replace(/[\s-]/g, "");

// ফর্মের এক একটা ভাগ — শিরোনাম, ছোট ব্যাখ্যা, তারপর ঘর
const Panel = ({ title, hint, children }) => (
  <Card className="flex flex-col gap-4">
    <div>
      <h2 className="text-base font-bold">{title}</h2>
      {hint && <p className="mt-0.5 text-sm text-muted">{hint}</p>}
    </div>
    {children}
  </Card>
);

// উপরে ধাপের চিহ্ন — ①──②
const Stepper = ({ step }) => (
  <ol data-stepper className="flex items-center gap-3" aria-label="ধাপ">
    {STEPS.map((label, index) => {
      const number = index + 1;
      const isDone = number < step;
      const isCurrent = number === step;
      return (
        <li key={label} aria-current={isCurrent ? "step" : undefined} className={cn("flex min-w-0 items-center gap-2", index < STEPS.length - 1 && "flex-1")}>
          <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold", isDone || isCurrent ? "bg-primary text-primary-foreground" : "border border-border bg-surface text-muted")}>
            {isDone ? <Check className="h-4 w-4" aria-hidden="true" /> : toBanglaNumber(number)}
          </span>
          <span className={cn("truncate text-sm font-semibold", isCurrent ? "text-foreground" : "text-muted", !isCurrent && "hidden sm:inline")}>{label}</span>
          {index < STEPS.length - 1 && <span className={cn("h-0.5 min-w-6 flex-1 rounded-full", isDone ? "bg-primary" : "bg-border")} aria-hidden="true" />}
        </li>
      );
    })}
  </ol>
);

// লিখতে লিখতে — গ্রাহক খোঁজার তালিকায় যেমন দেখবেন
const MistriPreview = ({ name, photo, workTypes, areas, radiusKm, visitCharge, experienceYears }) => {
  const shownName = name.trim() || "আপনার নাম";
  return (
    <div data-mistri-preview className="flex flex-col gap-2">
      <p className="text-xs font-semibold tracking-wide text-muted uppercase">গ্রাহক আপনাকে যেমন দেখবেন</p>
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card">
        <div className="flex items-start gap-3">
          <MistriAvatar photo={photo} name={shownName} size="h-14 w-14 text-lg" />
          <div className="min-w-0 flex-1">
            <p className="font-bold wrap-break-word">{shownName}</p>
            <p className="text-sm wrap-break-word text-muted">{workTypes.length ? workNames(workTypes) : "কী কাজ করেন"}</p>
          </div>
        </div>
        <div className="flex flex-col gap-1.5 text-xs text-muted">
          <span className="flex items-start gap-1.5">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="wrap-break-word">{areas.length ? `${areas.map(({ name: area }) => area).join(", ")} ও আশেপাশে` : "আপনার এলাকা"}</span>
          </span>
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5 shrink-0 text-warning" aria-hidden="true" />
              নতুন
            </span>
            <span>{radiusLabel(radiusKm)}</span>
            {experienceYears !== "" && experienceYears !== null && <span>{toBanglaNumber(experienceYears)} বছরের অভিজ্ঞতা</span>}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-border pt-3 text-sm">
          <span>{visitCharge !== "" && visitCharge !== null ? `ভিজিট ${formatMoney(Number(visitCharge))} থেকে` : "দাম ফোনে জানাবেন"}</span>
          <span className="rounded-lg bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">Call</span>
        </div>
      </div>
      <p className="text-xs text-muted">ছবি, কাজের সময় আর অভিজ্ঞতা দিলে গ্রাহক বেশি বিশ্বাস করেন।</p>
    </div>
  );
};

// মিস্ত্রির প্রোফাইল — setup এ দুই ধাপে শুধু আবশ্যিক ঘর, পরে প্রোফাইল পাতায় পুরো ফর্ম
const MistriProfileForm = ({ profile, account, isSetup = false, onSaved }) => {
  const [step, setStep] = useState(1);
  const [values, setValues] = useState(() => initialOf(profile, account));
  const [workTypes, setWorkTypes] = useState(profile?.workTypes ?? []);
  const [areas, setAreas] = useState(() => areasOf(profile));
  const [photo, setPhoto] = useState(profile?.photo ? [profile.photo] : []);
  const [isUploading, setIsUploading] = useState(false);
  const [errors, setErrors] = useState({});
  const [saveProfile, { isLoading }] = useSaveMistriProfileMutation();

  const change = (field) => (e) => {
    setValues((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors(({ [field]: removed, ...rest }) => rest);
  };

  const changeWorkTypes = (next) => {
    setWorkTypes(next);
    setErrors(({ workTypes: removed, ...rest }) => rest);
  };

  const changeAreas = (next) => {
    setAreas(next);
    setErrors(({ areas: removed, ...rest }) => rest);
  };

  const toggleDay = (day) => setValues((prev) => ({ ...prev, offDays: prev.offDays.includes(day) ? prev.offDays.filter((item) => item !== day) : [...prev.offDays, day] }));

  // যে ঘরগুলো এখন দেখা যাচ্ছে শুধু সেগুলো যাচাই — setup এর ধাপ ১ এ এলাকা নয়
  const validate = (part) => {
    const next = {};
    if (part !== 2) {
      if (!values.name.trim()) next.name = "নাম লিখুন";
      if (!PHONE.test(cleanPhone(values.phone))) next.phone = "সঠিক মোবাইল নম্বর লিখুন";
      if (values.whatsapp && !PHONE.test(cleanPhone(values.whatsapp))) next.whatsapp = "সঠিক নম্বর লিখুন";
      if (workTypes.length === 0) next.workTypes = "অন্তত একটা কাজ বাছুন";
    }
    if (part !== 1) {
      if (areas.length === 0) next.areas = "অন্তত একটা এলাকা যোগ করুন — লিখে খুঁজুন বা আমার লোকেশন চাপুন";
      if (!isSetup && !values.allDay && Boolean(values.from) !== Boolean(values.to)) next.hours = "কখন থেকে আর কখন পর্যন্ত — দুটোই দিন";
    }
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
        name: values.name,
        phone: values.phone,
        whatsapp: values.whatsapp,
        workTypes: workTypes.map(({ _id }) => _id),
        areas,
        district: values.district,
        radiusKm: values.radiusKm,
        ...(isSetup
          ? {}
          : {
              photo: photo[0] ?? null,
              hours: values.allDay ? { allDay: true, offDays: values.offDays } : { from: values.from || null, to: values.to || null, offDays: values.offDays },
              experienceYears: values.experienceYears === "" ? null : Number(values.experienceYears),
              about: values.about,
              visitCharge: values.visitCharge === "" ? null : Number(values.visitCharge),
              teamSize: values.teamSize === "" ? null : Number(values.teamSize),
            }),
      }).unwrap();
      toast.success(isSetup ? "প্রোফাইল চালু হয়েছে — এখন মানুষ আপনাকে খুঁজে পাবেন" : "প্রোফাইল সেভ হয়েছে");
      onSaved?.(data);
    } catch (err) {
      toast.error(getErrorMessage(err, "সেভ হয়নি। আবার চেষ্টা করুন।"));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSetup && step === 1) {
      if (validate(1)) goTo(2);
      return;
    }
    if (validate(isSetup ? 2 : undefined)) save();
  };

  const showAbout = !isSetup || step === 1;
  const showAreas = !isSetup || step === 2;
  const preview = (
    <MistriPreview
      name={values.name}
      photo={photo[0]?.url}
      workTypes={workTypes}
      areas={areas}
      radiusKm={values.radiusKm}
      visitCharge={values.visitCharge}
      experienceYears={values.experienceYears}
    />
  );

  return (
    // sidebar থাকলে জায়গা কম — প্রোফাইল পাতায় preview পাশে আসে আরও বড় পর্দায়
    <div className={cn("grid gap-6", isSetup ? "lg:grid-cols-[minmax(0,1fr)_18.5rem] lg:items-start" : "xl:grid-cols-[minmax(0,1fr)_18.5rem] xl:items-start")}>
      <form data-mistri-form data-step={isSetup ? step : undefined} onSubmit={handleSubmit} noValidate className="flex min-w-0 flex-col gap-4">
        {isSetup && <Stepper step={step} />}

        {showAbout && (
          <>
            <Panel title="আপনার তথ্য" hint="গ্রাহক এই নাম দেখবেন আর এই নম্বরে ফোন করবেন।">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input id="mistriName" label="নাম বা দোকানের নাম" value={values.name} onChange={change("name")} error={errors.name} className="sm:col-span-2" />
                <Input id="mistriPhone" type="tel" inputMode="tel" label="মোবাইল নম্বর" placeholder="01XXXXXXXXX" value={values.phone} onChange={change("phone")} error={errors.phone} />
                <Input id="mistriWhatsapp" type="tel" inputMode="tel" label="WhatsApp (আলাদা হলে)" placeholder="না দিলে উপরের নম্বর" value={values.whatsapp} onChange={change("whatsapp")} error={errors.whatsapp} />
              </div>
            </Panel>

            <Panel title="কী কাজ করেন" hint="যে কাজগুলো ভালো পারেন — ৬টা পর্যন্ত।">
              <WorkTypePicker selected={workTypes} onChange={changeWorkTypes} />
              {errors.workTypes && <p className="text-sm text-danger">{errors.workTypes}</p>}
            </Panel>
          </>
        )}

        {showAreas && (
          <Panel title="আপনি কোন কোন এলাকায় কাজ করতে চান?" hint="৫টা পর্যন্ত এলাকা দিন। এসব এলাকার কাছের গ্রাহক খুঁজলে আপনাকে দেখবেন।">
            <ServiceAreaPicker
              areas={areas}
              onChange={changeAreas}
              radiusKm={values.radiusKm}
              onRadiusChange={(km) => setValues((prev) => ({ ...prev, radiusKm: km }))}
              onDistrict={(district) => setValues((prev) => ({ ...prev, district }))}
              error={errors.areas}
            />
          </Panel>
        )}

        {!isSetup && (
          <>
            <Panel title="আপনার ছবি" hint="মুখ পরিষ্কার দেখা যায় এমন ছবি — গ্রাহক বেশি বিশ্বাস করেন।">
              <MultiImageUpload target="mistri" photos={photo} onChange={setPhoto} onBusyChange={setIsUploading} max={1} hasCover={false} />
              <Link href="/mistri/photos" className="w-fit text-sm font-semibold text-primary hover:underline">
                আগের কাজের ছবি আলাদা পাতায় →
              </Link>
            </Panel>

            <Panel title="কাজের সময়" hint="'এখন খোলা' খুঁজলে এই সময় ধরে দেখানো হয়।">
              <Checkbox id="mistriAllDay" label="২৪ ঘণ্টা কাজ করি" checked={values.allDay} onChange={(e) => setValues((prev) => ({ ...prev, allDay: e.target.checked }))} />
              {!values.allDay && (
                <div className="grid grid-cols-2 gap-4 sm:max-w-md">
                  <Input id="mistriFrom" type="time" label="কখন থেকে" value={values.from} onChange={change("from")} />
                  <Input id="mistriTo" type="time" label="কখন পর্যন্ত" value={values.to} onChange={change("to")} />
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

            <Panel title="অভিজ্ঞতা ও দাম">
              <div className="grid gap-4 sm:grid-cols-3">
                <Input id="mistriExperience" type="number" inputMode="numeric" min="0" max="60" label="কত বছরের অভিজ্ঞতা" value={values.experienceYears} onChange={change("experienceYears")} />
                <Input id="mistriVisit" type="number" inputMode="numeric" min="0" label="ভিজিট চার্জ (৳, ঐচ্ছিক)" placeholder="যেমন: 300" value={values.visitCharge} onChange={change("visitCharge")} />
                <Input id="mistriTeam" type="number" inputMode="numeric" min="1" max="100" label="দলে কতজন" value={values.teamSize} onChange={change("teamSize")} />
              </div>
              <Textarea id="mistriAbout" label="নিজের সম্পর্কে (২–৩ লাইন)" rows={3} maxLength={500} placeholder="যেমন: ১০ বছর ধরে বাসার পানির লাইন ও স্যানিটারির কাজ করি। ছুটির দিনেও আসি।" value={values.about} onChange={change("about")} />
            </Panel>
          </>
        )}

        {((isSetup && step === 2) || !isSetup) && <div className={isSetup ? "lg:hidden" : "xl:hidden"}>{preview}</div>}

        {/* ফোনে নিচে আটকে থাকে — আঙুলের কাছে; প্রোফাইল পাতায় নিচের menu র উপরে */}
        <div
          data-form-actions
          className={cn(
            "sticky z-20 -mx-4 flex gap-3 border-t border-border bg-surface/95 px-4 py-3 backdrop-blur sm:static sm:mx-0 sm:justify-end sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none",
            isSetup ? "bottom-0" : "bottom-[calc(4rem+env(safe-area-inset-bottom))] md:bottom-0"
          )}
        >
          {isSetup && step === 2 && (
            <Button type="button" variant="outline" size="lg" onClick={() => goTo(1)}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              পেছনে
            </Button>
          )}
          <Button type="submit" size="lg" isLoading={isLoading} disabled={isUploading} className="flex-1 sm:flex-none">
            {isSetup ? (
              step === 1 ? (
                <>
                  পরের ধাপ
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              ) : (
                "প্রোফাইল চালু করুন"
              )
            ) : (
              "Save"
            )}
          </Button>
        </div>
      </form>

      <aside className={cn("hidden", isSetup ? "lg:sticky lg:top-20 lg:block" : "xl:sticky xl:top-20 xl:block")}>{preview}</aside>
    </div>
  );
};

export default MistriProfileForm;
