"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Building2, Check, UserRound, X } from "lucide-react";
import { toast } from "sonner";
import { Panel, Stepper } from "@/components/provider/FormParts";
import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import Input from "@/components/ui/Input";
import MultiImageUpload from "@/components/ui/MultiImageUpload";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import { cn } from "@/lib/cn";
import { DISTRICT_OPTIONS } from "@/lib/districts";
import { ENGINEER_TYPES } from "@/lib/engineerOptions";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useSaveEngineerProfileMutation } from "@/redux/features/engineer/engineerApi";

const STEPS = ["আপনি ও আপনার কাজ", "কোথায় কাজ করেন"];
const PHONE = /^01[3-9]\d{8}$/;
const MAX_INDIVIDUAL_DISTRICTS = 3;
const cleanPhone = (value) => String(value ?? "").replace(/[\s-]/g, "");
const numberOrNull = (value) => (value === "" || value === null || value === undefined ? null : Number(value));

const initialOf = (profile, account) => ({
  kind: profile?.kind ?? "individual",
  name: profile?.name ?? account?.name ?? "",
  contactName: profile?.contactName ?? "",
  types: profile?.types ?? [],
  phone: profile?.phone ?? account?.phone ?? "",
  whatsapp: profile?.whatsapp ?? "",
  districts: profile?.districts ?? [],
  allDistricts: profile?.allDistricts ?? false,
  officeDistrict: profile?.officeDistrict ?? "",
  officeAddress: profile?.officeAddress ?? "",
  experienceYears: profile?.experienceYears ?? "",
  teamSize: profile?.teamSize ?? "",
  about: profile?.about ?? "",
  website: profile?.website ?? "",
  facebook: profile?.facebook ?? "",
  ieb: profile?.credentials?.ieb ?? "",
  iab: profile?.credentials?.iab ?? "",
  rajuk: profile?.credentials?.rajuk ?? "",
  tradeLicense: profile?.credentials?.tradeLicense ?? "",
});

const KindChoice = ({ value, onChange }) => (
  <div role="radiogroup" aria-label="আপনি কে" className="grid gap-2 sm:grid-cols-2">
    {[
      { key: "individual", title: "একক", hint: "নিজে কাজ করি — ইঞ্জিনিয়ার, আর্কিটেক্ট বা ঠিকাদার", icon: UserRound },
      { key: "company", title: "প্রতিষ্ঠান / ফার্ম", hint: "টিম আছে, অফিস আছে, অনেক জেলায় কাজ", icon: Building2 },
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

// ইঞ্জিনিয়ার ও নির্মাণের প্রোফাইল — setup এ দুই ধাপে আবশ্যিক ঘর, পরে প্রোফাইল পাতায় পুরোটা
const EngineerProfileForm = ({ profile, account, isSetup = false, onSaved }) => {
  const [step, setStep] = useState(1);
  const [values, setValues] = useState(() => initialOf(profile, account));
  const [photo, setPhoto] = useState(profile?.photo ? [profile.photo] : []);
  const [isUploading, setIsUploading] = useState(false);
  const [errors, setErrors] = useState({});
  const [saveProfile, { isLoading }] = useSaveEngineerProfileMutation();
  // ধরন একবার ঠিক হলে আর বদলায় না
  const isCompany = values.kind === "company";
  const kindLocked = Boolean(profile);

  const set = (patch) => setValues((prev) => ({ ...prev, ...patch }));
  const change = (field) => (e) => {
    set({ [field]: e.target.value });
    setErrors(({ [field]: removed, ...rest }) => rest);
  };
  // আগের মান থেকে — পরপর দ্রুত চাপলেও কোনোটা হারায় না
  const toggleType = (key) => setValues((prev) => ({ ...prev, types: prev.types.includes(key) ? prev.types.filter((item) => item !== key) : [...prev.types, key] }));
  const addDistrict = (district) => district && setValues((prev) => (prev.districts.includes(district) ? prev : { ...prev, districts: [...prev.districts, district] }));

  const validate = (part) => {
    const next = {};
    if (!part || part === 1) {
      if (!values.name.trim()) next.name = isCompany ? "প্রতিষ্ঠানের নাম লিখুন" : "নাম লিখুন";
      if (!PHONE.test(cleanPhone(values.phone))) next.phone = "সঠিক মোবাইল নম্বর লিখুন";
      if (values.whatsapp && !PHONE.test(cleanPhone(values.whatsapp))) next.whatsapp = "সঠিক নম্বর লিখুন";
      if (values.types.length === 0) next.types = "কী কাজ করেন — অন্তত একটা বাছুন";
    }
    if (!part || part === 2) {
      if (!(isCompany && values.allDistricts) && values.districts.length === 0) next.districts = "কোন জেলায় কাজ করেন — অন্তত একটা বাছুন";
      if (!isCompany && values.districts.length > MAX_INDIVIDUAL_DISTRICTS) next.districts = `একক হিসেবে সর্বোচ্চ ${toBanglaNumber(MAX_INDIVIDUAL_DISTRICTS)}টা জেলা`;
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
        kind: values.kind,
        name: values.name,
        contactName: values.contactName,
        types: values.types,
        phone: cleanPhone(values.phone),
        whatsapp: cleanPhone(values.whatsapp),
        districts: isCompany && values.allDistricts ? [] : values.districts,
        allDistricts: isCompany && values.allDistricts,
        officeDistrict: values.officeDistrict,
        officeAddress: values.officeAddress,
        experienceYears: numberOrNull(values.experienceYears),
        teamSize: numberOrNull(values.teamSize),
        about: values.about,
        website: values.website,
        facebook: values.facebook,
        photo: photo[0] ?? null,
        credentials: { ieb: values.ieb, iab: values.iab, rajuk: values.rajuk, tradeLicense: values.tradeLicense },
      }).unwrap();
      toast.success(isSetup ? "প্রোফাইল চালু হয়েছে — এখন প্রকল্প যোগ করুন" : "প্রোফাইল সেভ হয়েছে");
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

  const shows = (part) => !isSetup || step === part;

  return (
    <form data-engineer-form data-step={isSetup ? step : undefined} onSubmit={handleSubmit} noValidate className="flex min-w-0 flex-col gap-4">
      {isSetup && <Stepper steps={STEPS} step={step} />}

      {shows(1) && (
        <>
          {!kindLocked && (
            <Panel title="আপনি কে?" hint="প্রতিষ্ঠান হলে যত খুশি জেলা বা সারা দেশ দিতে পারবেন।">
              <KindChoice value={values.kind} onChange={(kind) => set({ kind })} />
            </Panel>
          )}
          <Panel title="কী কাজ করেন?" hint="যা যা করেন সব বাছুন — গ্রাহক এই ধরন দেখে খোঁজেন।">
            <div data-engineer-types className="grid gap-2 sm:grid-cols-2">
              {ENGINEER_TYPES.map(({ key, name, hint }) => {
                const isPicked = values.types.includes(key);
                return (
                  <button key={key} type="button" aria-pressed={isPicked} data-engineer-type={key} onClick={() => toggleType(key)} className={cn("flex items-start gap-2 rounded-xl border p-3 text-left transition-colors", isPicked ? "border-primary bg-primary-soft ring-1 ring-primary" : "border-border bg-surface hover:border-primary")}>
                    <span className={cn("mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border", isPicked ? "border-primary bg-primary text-primary-foreground" : "border-border")}>{isPicked && <Check className="h-3.5 w-3.5" aria-hidden="true" />}</span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">{name}</span>
                      <span className="block text-xs text-muted">{hint}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            {errors.types && <p className="text-sm text-danger">{errors.types}</p>}
          </Panel>
          <Panel title={isCompany ? "প্রতিষ্ঠানের তথ্য" : "আপনার তথ্য"} hint="গ্রাহক এই নাম দেখবেন আর এই নম্বরে ফোন করবেন।">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input id="engineerName" label={isCompany ? "প্রতিষ্ঠানের নাম" : "নাম"} value={values.name} onChange={change("name")} error={errors.name} className="sm:col-span-2" />
              {isCompany && <Input id="engineerContact" label="যোগাযোগের মানুষের নাম (ঐচ্ছিক)" value={values.contactName} onChange={change("contactName")} className="sm:col-span-2" />}
              <Input id="engineerPhone" type="tel" inputMode="tel" label="মোবাইল নম্বর" placeholder="01XXXXXXXXX" value={values.phone} onChange={change("phone")} error={errors.phone} />
              <Input id="engineerWhatsapp" type="tel" inputMode="tel" label="WhatsApp (আলাদা হলে)" placeholder="না দিলে উপরের নম্বর" value={values.whatsapp} onChange={change("whatsapp")} error={errors.whatsapp} />
            </div>
          </Panel>
        </>
      )}

      {shows(2) && (
        <Panel title="কোন জেলায় কাজ করেন?" hint={isCompany ? "সারা দেশে কাজ করলে নিচে চিহ্ন দিন।" : `একক হিসেবে ${toBanglaNumber(MAX_INDIVIDUAL_DISTRICTS)}টা পর্যন্ত জেলা।`}>
          {isCompany && <Checkbox id="engineerAll" label="সারা দেশে কাজ করি" checked={values.allDistricts} onChange={(e) => set({ allDistricts: e.target.checked })} />}
          {!(isCompany && values.allDistricts) && (
            <>
              <Select id="engineerDistrictAdd" label="জেলা যোগ করুন" placeholder="বাছুন" options={DISTRICT_OPTIONS.filter(({ value }) => !values.districts.includes(value))} value="" onChange={(e) => addDistrict(e.target.value)} disabled={!isCompany && values.districts.length >= MAX_INDIVIDUAL_DISTRICTS} />
              <div data-engineer-districts className="flex flex-wrap gap-2">
                {values.districts.map((district) => (
                  <button key={district} type="button" onClick={() => setValues((prev) => ({ ...prev, districts: prev.districts.filter((item) => item !== district) }))} className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-primary-soft px-3 text-sm font-medium text-primary" aria-label={`${district} সরান`}>
                    {district}
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </>
          )}
          {errors.districts && <p className="text-sm text-danger">{errors.districts}</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            <Select id="engineerOfficeDistrict" label="অফিস কোন জেলায় (ঐচ্ছিক)" placeholder="বাছুন" options={DISTRICT_OPTIONS} value={values.officeDistrict} onChange={change("officeDistrict")} />
            <Input id="engineerOffice" label="অফিসের ঠিকানা (ঐচ্ছিক)" value={values.officeAddress} onChange={change("officeAddress")} />
          </div>
        </Panel>
      )}

      {!isSetup && (
        <>
          <Panel title="ছবি ও পরিচয়" hint="নিজের ছবি বা প্রতিষ্ঠানের logo।">
            <MultiImageUpload target="engineer" photos={photo} onChange={setPhoto} onBusyChange={setIsUploading} max={1} hasCover={false} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input id="engineerExperience" type="number" inputMode="numeric" min="0" max="70" label="কত বছরের অভিজ্ঞতা" value={values.experienceYears} onChange={change("experienceYears")} />
              <Input id="engineerTeam" type="number" inputMode="numeric" min="1" label="টিমে কতজন" value={values.teamSize} onChange={change("teamSize")} />
            </div>
            <Textarea id="engineerAbout" label="নিজের বা প্রতিষ্ঠানের সম্পর্কে" rows={4} maxLength={1000} placeholder="কী ধরনের কাজ করেন, কোন কাজে সবচেয়ে ভালো, কত প্রকল্প শেষ করেছেন" value={values.about} onChange={change("about")} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input id="engineerWebsite" label="Website (ঐচ্ছিক)" placeholder="example.com" value={values.website} onChange={change("website")} />
              <Input id="engineerFacebook" label="Facebook পাতা (ঐচ্ছিক)" placeholder="facebook.com/…" value={values.facebook} onChange={change("facebook")} />
            </div>
          </Panel>
          <Panel title="যাচাইয়ের কাগজ (গোপন)" hint="কেউ দেখবে না — Grihox যাচাই করলে প্রোফাইলে ✓ চিহ্ন বসবে।">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input id="engineerIeb" label="IEB সদস্য নম্বর (ইঞ্জিনিয়ার)" value={values.ieb} onChange={change("ieb")} />
              <Input id="engineerIab" label="IAB সদস্য নম্বর (আর্কিটেক্ট)" value={values.iab} onChange={change("iab")} />
              <Input id="engineerRajuk" label="RAJUK তালিকাভুক্তি নম্বর" value={values.rajuk} onChange={change("rajuk")} />
              <Input id="engineerLicense" label="ট্রেড লাইসেন্স নম্বর" value={values.tradeLicense} onChange={change("tradeLicense")} />
            </div>
          </Panel>
        </>
      )}

      <div data-form-actions className="sticky bottom-0 z-20 -mx-4 flex gap-3 border-t border-border bg-surface/95 px-4 py-3 backdrop-blur sm:static sm:mx-0 sm:justify-end sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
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
  );
};

export default EngineerProfileForm;
