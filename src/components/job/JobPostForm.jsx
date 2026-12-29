"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Wrench } from "lucide-react";
import { toast } from "sonner";
import { Choice } from "@/components/booking/BookingForm";
import EmailCodeLogin from "@/components/booking/EmailCodeLogin";
import { WORK_ICONS } from "@/components/mistri/WorkTypePicker";
import { Panel, Stepper } from "@/components/provider/FormParts";
import LocationSearch from "@/components/toLet/LocationSearch";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import MultiImageUpload from "@/components/ui/MultiImageUpload";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import { useAuthToken } from "@/hooks/useAuthToken";
import { dayText } from "@/lib/bookingOptions";
import { cn } from "@/lib/cn";
import { DISTRICT_OPTIONS } from "@/lib/districts";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { JOB_WHEN, jobPath } from "@/lib/jobOptions";
import { areaShortName } from "@/lib/mistriOptions";
import { useCreateJobPostMutation } from "@/redux/features/job/jobApi";

const STEPS = ["কী কাজ", "কোথায় ও কবে", "যোগাযোগ"];
const DRAFT_KEY = "grihox_job_draft";
const PHONE = /^01[3-9]\d{8}$/;
const EMPTY = { workType: "", description: "", place: { label: "", lat: null, lng: null }, district: "", areaName: "", address: "", when: "today", day: "", contactName: "", contactPhone: "", issue: "" };

// আজ থেকে ৩০ দিন — বাংলাদেশের তারিখ
const jobDays = () => {
  const today = new Date(Date.now() + 6 * 3600000);
  return Array.from({ length: 31 }, (_, index) => new Date(today.getTime() + index * 86400000).toISOString().slice(0, 10));
};

const readDraft = () => {
  try {
    return { ...EMPTY, ...JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? "{}") };
  } catch {
    return EMPTY;
  }
};

// বাড়িওয়ালার অভিযোগ বা অন্য পাতা থেকে আসা link — কাজ, বর্ণনা, জায়গা আগে থেকে
// ?work=&desc=&area=&district=&lat=&lng=&issue=
const prefillFromLink = (draft) => {
  const params = new URLSearchParams(window.location.search);
  if ([...params.keys()].length === 0) return draft;
  const lat = Number(params.get("lat"));
  const lng = Number(params.get("lng"));
  const area = (params.get("area") ?? "").slice(0, 60);
  return {
    ...draft,
    ...(params.get("work") ? { workType: params.get("work") } : {}),
    ...(params.get("desc") ? { description: params.get("desc").slice(0, 600) } : {}),
    ...(area ? { areaName: area } : {}),
    ...(params.get("district") ? { district: params.get("district") } : {}),
    ...(lat && lng ? { place: { label: area || "বাসা", lat, lng } } : {}),
    ...(params.get("issue") ? { issue: params.get("issue") } : {}),
  };
};

// কোন কাজ — শুরুর তালিকা বড় বোতামে icon সহ, বাকিগুলো তালিকায়
const WorkChoice = ({ workTypes, value, onChange }) => {
  const main = workTypes.filter(({ isDefault }) => isDefault);
  const others = workTypes.filter(({ isDefault }) => !isDefault);
  return (
    <div className="flex flex-col gap-3">
      <div role="radiogroup" aria-label="কোন কাজ" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {main.map(({ _id, name, nameEn }) => {
          const Icon = WORK_ICONS[nameEn] ?? Wrench;
          const isOn = value === _id;
          return (
            <button key={_id} type="button" role="radio" aria-checked={isOn} data-job-work={nameEn || name} onClick={() => onChange(_id)} className={cn("flex min-h-12 items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm font-semibold transition-colors", isOn ? "border-primary bg-primary-soft ring-1 ring-primary" : "border-border bg-surface hover:border-primary")}>
              <Icon className="h-4.5 w-4.5 shrink-0 text-primary" aria-hidden="true" />
              <span className="min-w-0 flex-1 wrap-break-word">{name}</span>
              {isOn && <Check className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />}
            </button>
          );
        })}
      </div>
      {others.length > 0 && <Select id="jobWorkOther" label="তালিকায় নেই? অন্য কাজ" placeholder="বাছুন" options={others.map(({ _id, name }) => ({ value: _id, label: name }))} value={others.some(({ _id }) => _id === value) ? value : ""} onChange={(e) => e.target.value && onChange(e.target.value)} />}
    </div>
  );
};

// মিস্ত্রি ডাকুন — তিন ধাপ; login না থাকলে শেষে ইমেইল কোড, তারপর নিজে থেকে পাঠানো
// direct — শুধু একজন মিস্ত্রিকে পাঠানো ({ code, name }); তাঁর কাজের ধরনগুলোই workTypes এ আসে
const JobPostForm = ({ workTypes, direct = null }) => {
  const router = useRouter();
  const token = useAuthToken();
  const [step, setStep] = useState(1);
  const [values, setValues] = useState(EMPTY);
  const [photos, setPhotos] = useState([]);
  const [isRestored, setIsRestored] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [createPost, { isLoading }] = useCreateJobPostMutation();
  const days = jobDays();

  useEffect(() => {
    const draft = prefillFromLink(readDraft());
    // অভিযোগ থেকে এলে কাজ ইংরেজি নামে (Plumber) — তালিকার id তে বদলানো
    const byName = workTypes.find(({ _id, nameEn }) => _id !== draft.workType && nameEn === draft.workType);
    const ready = byName ? { ...draft, workType: byName._id } : draft;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setValues(ready.day && !days.includes(ready.day) ? { ...ready, day: "" } : ready);
    setIsRestored(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!isRestored) return;
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(values));
    } catch {
      // private window — মনে রাখা ছাড়াই চলে
    }
  }, [values, isRestored]);

  const set = (patch) => setValues((prev) => ({ ...prev, ...patch }));
  const handlePlace = (place) => set({ place, ...(place.lat ? { areaName: place.label === "আমার লোকেশন" ? values.areaName : areaShortName(place.label), ...(place.district ? { district: place.district } : {}) } : {}) });
  const workName = workTypes.find(({ _id }) => _id === values.workType)?.name;

  const problemOf = (part) => {
    if (part === 1) {
      if (!workName) return "কোন কাজ — বাছুন";
      if (values.description.trim().length < 10) return "কাজটা ২–৩ লাইনে লিখুন";
    }
    if (part === 2) {
      if (!values.place.lat) return "জায়গা বাছুন";
      if (!values.areaName.trim()) return "এলাকার নাম লিখুন";
      if (values.when === "date" && !values.day) return "তারিখ বাছুন";
    }
    if (part === 3) {
      if (!values.contactName.trim()) return "আপনার নাম লিখুন";
      if (!PHONE.test(values.contactPhone.replace(/[\s-]/g, ""))) return "সঠিক মোবাইল নম্বর লিখুন";
    }
    return null;
  };

  const goTo = (next) => {
    setStep(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submit = async () => {
    const { place, ...rest } = values;
    try {
      const { data } = await createPost({ ...rest, areaName: values.areaName.trim(), contactPhone: values.contactPhone.replace(/[\s-]/g, ""), lat: place.lat, lng: place.lng, photos, ...(values.when === "date" ? {} : { day: undefined }), ...(direct ? { directTo: direct.code } : {}) }).unwrap();
      try {
        sessionStorage.removeItem(DRAFT_KEY);
      } catch {
        // private window
      }
      toast.success(direct ? `পাঠানো হয়েছে — ${direct.name} খবর পেয়েছেন` : "পোস্ট হয়েছে — কাছের মিস্ত্রিরা খবর পাচ্ছেন");
      router.push(jobPath(data.code));
    } catch (err) {
      toast.error(getErrorMessage(err, "পাঠানো যায়নি। আবার চেষ্টা করুন।"));
    }
  };

  const handleNext = (event) => {
    event.preventDefault();
    const problem = problemOf(step);
    if (problem) return toast.error(problem);
    if (step < STEPS.length) return goTo(step + 1);
    if (token) submit();
  };

  return (
    <form data-job-form data-step={step} onSubmit={handleNext} noValidate className="flex flex-col gap-4">
      {direct && (
        <p data-job-direct className="rounded-xl bg-primary-soft px-4 py-2.5 text-sm font-semibold text-primary">
          শুধু {direct.name} এই কাজ দেখবেন — অন্য কেউ নয়
        </p>
      )}
      <Stepper steps={STEPS} step={step} />

      {step === 1 && (
        <>
          <Panel title="কোন কাজ?">
            <WorkChoice workTypes={workTypes} value={values.workType} onChange={(workType) => set({ workType })} />
          </Panel>
          <Panel title="কী সমস্যা?" hint="ছোট করে লিখুন — মিস্ত্রি বুঝে সাড়া দেবেন। দাম ফোনে ঠিক করবেন।">
            <Textarea id="jobDescription" label="কাজের বর্ণনা" rows={3} maxLength={600} placeholder="যেমন: বাথরুমের কল দিয়ে পানি পড়ছে, কল বদলাতে হবে" value={values.description} onChange={(e) => set({ description: e.target.value })} />
            {token ? (
              <>
                <p className="text-sm font-medium">ছবি (ঐচ্ছিক, ৫টা পর্যন্ত)</p>
                <MultiImageUpload target="booking" photos={photos} onChange={setPhotos} onBusyChange={setIsUploading} max={5} hasCover={false} />
              </>
            ) : (
              <p className="text-xs text-muted">ছবি দিতে চাইলে শেষ ধাপে ইমেইল যাচাইয়ের পরে এখানে ফিরে আসুন।</p>
            )}
          </Panel>
        </>
      )}

      {step === 2 && (
        <>
          <Panel title="কোথায়?">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <LocationSearch id="jobPlace" label="জায়গা" value={values.place} onChange={handlePlace} />
              </div>
              <Select id="jobDistrict" label="জেলা" placeholder="বাছুন" options={DISTRICT_OPTIONS} value={values.district} onChange={(e) => set({ district: e.target.value })} />
              <Input id="jobArea" label="এলাকার নাম (মিস্ত্রিরা দেখবেন)" placeholder="যেমন: মিরপুর ১০" maxLength={60} value={values.areaName} onChange={(e) => set({ areaName: e.target.value })} />
              <Textarea id="jobAddress" label="পুরো ঠিকানা (শুধু যাঁকে বাছবেন তিনি দেখবেন)" rows={2} maxLength={200} value={values.address} onChange={(e) => set({ address: e.target.value })} className="sm:col-span-2" />
            </div>
          </Panel>
          <Panel title="কবে লাগবে?">
            <Choice name="when" options={JOB_WHEN} value={values.when} onChange={(when) => set({ when })} columns="grid-cols-2 sm:grid-cols-4" />
            {values.when === "date" && <Select id="jobDay" label="তারিখ" placeholder="তারিখ বাছুন" options={days.map((day) => ({ value: day, label: dayText(day) }))} value={values.day} onChange={(e) => set({ day: e.target.value })} />}
          </Panel>
        </>
      )}

      {step === 3 && (
        <>
          <Panel title="আপনার যোগাযোগ" hint="নম্বর শুধু যাঁদের আপনি বাছবেন তাঁরা দেখবেন — সর্বোচ্চ ৩ জন।">
            <div className="grid gap-3 sm:grid-cols-2">
              <Input id="jobContactName" label="নাম" autoComplete="name" value={values.contactName} onChange={(e) => set({ contactName: e.target.value })} />
              <Input id="jobContactPhone" type="tel" inputMode="tel" label="মোবাইল" placeholder="01XXXXXXXXX" value={values.contactPhone} onChange={(e) => set({ contactPhone: e.target.value })} />
            </div>
          </Panel>
          <Panel title="এক নজরে">
            <ul data-job-summary className="flex flex-col gap-1.5 text-sm">
              <li>
                <span className="font-semibold">{workName ?? "—"}</span> · {values.when === "date" ? (values.day ? dayText(values.day) : "—") : JOB_WHEN.find(({ value }) => value === values.when)?.label}
              </li>
              <li>{values.areaName || "—"}</li>
              <li className="wrap-break-word text-muted">{values.description || "—"}</li>
            </ul>
          </Panel>
          {!token && (
            <Panel title="ইমেইল যাচাই করে পোস্ট করুন" hint="মিস্ত্রি সাড়া দিলে এই ইমেইলে জানাব, আর 'আমার বুকিং' পাতায় সব দেখতে পাবেন।">
              <EmailCodeLogin name={values.contactName} phone={values.contactPhone} checkFirst={() => problemOf(3)} submitLabel="যাচাই করে পোস্ট করুন" onDone={() => submit()} />
            </Panel>
          )}
        </>
      )}

      <div data-form-actions className="sticky bottom-0 z-20 -mx-4 flex gap-3 border-t border-border bg-surface/95 px-4 py-3 backdrop-blur sm:static sm:mx-0 sm:justify-end sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
        {step > 1 && (
          <Button type="button" variant="outline" size="lg" onClick={() => goTo(step - 1)}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            পেছনে
          </Button>
        )}
        {(step < STEPS.length || token) && (
          <Button type="submit" size="lg" isLoading={isLoading} disabled={isUploading} className="flex-1 sm:flex-none">
            {step < STEPS.length ? (
              <>
                পরের ধাপ
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            ) : (
              "পোস্ট করুন"
            )}
          </Button>
        )}
      </div>
    </form>
  );
};

export default JobPostForm;
