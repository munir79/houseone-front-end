"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { Choice } from "@/components/booking/BookingForm";
import EmailCodeLogin from "@/components/booking/EmailCodeLogin";
import { Panel, Stepper } from "@/components/provider/FormParts";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import MultiImageUpload from "@/components/ui/MultiImageUpload";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import { useAuthToken } from "@/hooks/useAuthToken";
import { BUDGETS, BUILD_NEEDS, NEED_TYPES, START_WHEN, buildPath, labelOf } from "@/lib/buildOptions";
import { DISTRICT_OPTIONS } from "@/lib/districts";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useCreateBuildPostMutation } from "@/redux/features/build/buildApi";

const STEPS = ["কী চান ও কোথায়", "বিস্তারিত", "যোগাযোগ"];
const DRAFT_KEY = "grihox_build_draft";
const PHONE = /^01[3-9]\d{8}$/;
const EMPTY = { need: "new_building", district: "", areaName: "", address: "", landKatha: "", floors: "", startWhen: "months3", budget: "", description: "", contactName: "", contactPhone: "", property: "" };
const numberOrNull = (value) => (value === "" || value === null || value === undefined ? null : Number(value));

const readDraft = () => {
  try {
    return { ...EMPTY, ...JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? "{}") };
  } catch {
    return EMPTY;
  }
};

// বাড়িওয়ালার বাড়ির পাতা থেকে — ?need=&district=&area=&floors=&property=
const prefillFromLink = (draft) => {
  const params = new URLSearchParams(window.location.search);
  if ([...params.keys()].length === 0) return draft;
  return {
    ...draft,
    ...(BUILD_NEEDS.some(({ value }) => value === params.get("need")) ? { need: params.get("need") } : {}),
    ...(DISTRICT_OPTIONS.some(({ value }) => value === params.get("district")) ? { district: params.get("district") } : {}),
    ...(params.get("area") ? { areaName: params.get("area").slice(0, 60) } : {}),
    ...(params.get("floors") ? { floors: params.get("floors") } : {}),
    ...(params.get("property") ? { property: params.get("property") } : {}),
  };
};

// প্রকল্প পোস্ট — তিন ধাপ; login না থাকলে শেষে ইমেইল কোড, তারপর নিজে থেকে পাঠানো
// direct — শুধু একজন প্রতিষ্ঠানকে পাঠানো ({ code, name, types }); শুধু তাঁর কাজের ধরন দেখায়
const BuildPostForm = ({ direct = null }) => {
  const needs = direct ? BUILD_NEEDS.filter(({ value }) => NEED_TYPES[value]?.some((type) => direct.types.includes(type))) : BUILD_NEEDS;
  const router = useRouter();
  const token = useAuthToken();
  const [step, setStep] = useState(1);
  const [values, setValues] = useState(EMPTY);
  const [photos, setPhotos] = useState([]);
  const [isRestored, setIsRestored] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [createPost, { isLoading }] = useCreateBuildPostMutation();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setValues(prefillFromLink(readDraft()));
    setIsRestored(true);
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
  const change = (field) => (e) => set({ [field]: e.target.value });

  const problemOf = (part) => {
    if (part === 1) {
      if (!values.district) return "জেলা বাছুন";
      if (!values.areaName.trim()) return "এলাকার নাম লিখুন";
    }
    if (part === 2 && values.description.trim().length < 10) return "প্রকল্পের কথা ২–৩ লাইনে লিখুন";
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
    try {
      const need = needs.some(({ value }) => value === values.need) ? values.need : needs[0]?.value;
      const { data } = await createPost({ ...values, need, areaName: values.areaName.trim(), landKatha: numberOrNull(values.landKatha), floors: numberOrNull(values.floors), contactPhone: values.contactPhone.replace(/[\s-]/g, ""), photos, ...(direct ? { directTo: direct.code } : {}) }).unwrap();
      try {
        sessionStorage.removeItem(DRAFT_KEY);
      } catch {
        // private window
      }
      toast.success(direct ? `পাঠানো হয়েছে — ${direct.name} খবর পেয়েছেন` : "পোস্ট হয়েছে — মিলে যাওয়া ইঞ্জিনিয়ার ও প্রতিষ্ঠানেরা খবর পাচ্ছেন");
      router.push(buildPath(data.code));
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
    <form data-build-form data-step={step} onSubmit={handleNext} noValidate className="flex flex-col gap-4">
      {direct && (
        <p data-build-direct className="rounded-xl bg-primary-soft px-4 py-2.5 text-sm font-semibold text-primary">
          শুধু {direct.name} এই প্রকল্প দেখবেন — অন্য কেউ নয়
        </p>
      )}
      <Stepper steps={STEPS} step={step} />

      {step === 1 && (
        <>
          <Panel title="কী চান?" hint="এটা দেখেই ঠিক মানুষের কাছে খবর যাবে।">
            <Choice name="need" options={needs} value={needs.some(({ value }) => value === values.need) ? values.need : needs[0]?.value} onChange={(need) => set({ need })} columns="grid-cols-1 sm:grid-cols-2" />
          </Panel>
          <Panel title="কোথায়?">
            <div className="grid gap-4 sm:grid-cols-2">
              <Select id="buildDistrict" label="জেলা" placeholder="বাছুন" options={DISTRICT_OPTIONS} value={values.district} onChange={change("district")} />
              <Input id="buildArea" label="এলাকা (সবাই দেখবেন)" placeholder="যেমন: মিরপুর ১০" maxLength={60} value={values.areaName} onChange={change("areaName")} />
              <Textarea id="buildAddress" label="পুরো ঠিকানা (শুধু যাঁদের বাছবেন তাঁরা দেখবেন)" rows={2} maxLength={200} value={values.address} onChange={change("address")} className="sm:col-span-2" />
            </div>
          </Panel>
        </>
      )}

      {step === 2 && (
        <>
          <Panel title="প্রকল্পের কথা" hint="জমি, কী বানাতে চান, বিশেষ কিছু — যত পরিষ্কার, তত ঠিক মানুষ সাড়া দেবেন। দাম আলোচনায় ঠিক হবে।">
            <div className="grid grid-cols-2 gap-4">
              <Input id="buildKatha" type="number" inputMode="decimal" min="0" label="জমি (কাঠা, ঐচ্ছিক)" value={values.landKatha} onChange={change("landKatha")} />
              <Input id="buildFloors" type="number" inputMode="numeric" min="0" label="কত তলা (ঐচ্ছিক)" value={values.floors} onChange={change("floors")} />
            </div>
            <Textarea id="buildDescription" label="বর্ণনা" rows={4} maxLength={1500} placeholder="যেমন: ৫ কাঠা জমিতে ৬ তলা বাসা, নিচে গাড়ি রাখার জায়গা, প্রতি তলায় ২টা ফ্ল্যাট" value={values.description} onChange={change("description")} />
            {token ? (
              <>
                <p className="text-sm font-medium">জমি বা বাড়ির ছবি (ঐচ্ছিক, ৫টা পর্যন্ত)</p>
                <MultiImageUpload target="booking" photos={photos} onChange={setPhotos} onBusyChange={setIsUploading} max={5} hasCover={false} />
              </>
            ) : (
              <p className="text-xs text-muted">ছবি দিতে চাইলে শেষ ধাপে ইমেইল যাচাইয়ের পরে এখানে ফিরে আসুন।</p>
            )}
          </Panel>
          <Panel title="কবে শুরু করতে চান?">
            <Choice name="start" options={START_WHEN} value={values.startWhen} onChange={(startWhen) => set({ startWhen })} columns="grid-cols-2 sm:grid-cols-4" />
          </Panel>
          <Panel title="আন্দাজি বাজেট (ঐচ্ছিক)" hint="শুধু ঠিক মানুষ যাতে সাড়া দেন — কেউ দাম দেখবেন না।">
            <Select id="buildBudget" label="বাজেট" options={BUDGETS} value={values.budget} onChange={change("budget")} />
          </Panel>
        </>
      )}

      {step === 3 && (
        <>
          <Panel title="আপনার যোগাযোগ" hint={`নম্বর শুধু যাঁদের আপনি বাছবেন তাঁরা দেখবেন — সর্বোচ্চ ${toBanglaNumber(5)} জন।`}>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input id="buildContactName" label="নাম" autoComplete="name" value={values.contactName} onChange={change("contactName")} />
              <Input id="buildContactPhone" type="tel" inputMode="tel" label="মোবাইল" placeholder="01XXXXXXXXX" value={values.contactPhone} onChange={change("contactPhone")} />
            </div>
          </Panel>
          <Panel title="এক নজরে">
            <ul data-build-summary className="flex flex-col gap-1.5 text-sm">
              <li className="font-semibold">{labelOf(BUILD_NEEDS, values.need)}</li>
              <li>
                {values.areaName || "—"}, {values.district || "—"}
                {values.landKatha ? ` · ${toBanglaNumber(values.landKatha)} কাঠা` : ""}
                {values.floors ? ` · ${toBanglaNumber(values.floors)} তলা` : ""}
              </li>
              <li className="text-muted">
                {labelOf(START_WHEN, values.startWhen)}
                {values.budget ? ` · ${labelOf(BUDGETS, values.budget)}` : ""}
              </li>
            </ul>
          </Panel>
          {!token && (
            <Panel title="ইমেইল যাচাই করে পোস্ট করুন" hint="কেউ সাড়া দিলে এই ইমেইলে জানাব, আর 'আমার বুকিং' পাতায় সব দেখতে পাবেন।">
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

export default BuildPostForm;
