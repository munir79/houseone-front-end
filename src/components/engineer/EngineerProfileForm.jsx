"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BadgeCheck, Building2, Camera, Check, Contact, HardHat, MapPinned, UserRound, Users, X } from "lucide-react";
import { toast } from "sonner";
import { Panel, Stepper } from "@/components/provider/FormParts";
import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import Input from "@/components/ui/Input";
import MultiImageUpload from "@/components/ui/MultiImageUpload";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import { cn } from "@/lib/cn";
import { DISTRICT_OPTIONS_EN } from "@/lib/districts";
import { ENGINEER_TYPES } from "@/lib/engineerOptions";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { useSaveEngineerProfileMutation } from "@/redux/features/engineer/engineerApi";

const STEPS = ["You and your work", "Where you work"];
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
});

const KindChoice = ({ value, onChange }) => (
  <div role="radiogroup" aria-label="Who are you" className="grid gap-2 sm:grid-cols-2">
    {[
      { key: "individual", title: "Individual", hint: "I work myself — engineer, architect or contractor", icon: UserRound },
      { key: "company", title: "Company / firm", hint: "A team and an office, working in many districts", icon: Building2 },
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
      if (!values.name.trim()) next.name = isCompany ? "Enter the company name" : "Enter your name";
      if (!PHONE.test(cleanPhone(values.phone))) next.phone = "Enter a valid mobile number";
      if (values.whatsapp && !PHONE.test(cleanPhone(values.whatsapp))) next.whatsapp = "Enter a valid number";
      if (values.types.length === 0) next.types = "Pick at least one type of work";
    }
    if (!part || part === 2) {
      if (!(isCompany && values.allDistricts) && values.districts.length === 0) next.districts = "Pick at least one district";
      if (!isCompany && values.districts.length > MAX_INDIVIDUAL_DISTRICTS) next.districts = `Individuals can pick up to ${MAX_INDIVIDUAL_DISTRICTS} districts`;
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
        // company র মোট সংখ্যা Team পাতায়
        ...(isCompany ? {} : { teamSize: numberOrNull(values.teamSize) }),
        about: values.about,
        website: values.website,
        facebook: values.facebook,
        photo: photo[0] ?? null,
      }).unwrap();
      toast.success(isSetup ? "Your profile is live — now add a project" : "Profile saved");
      onSaved?.(data);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not save. Please try again."));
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
      {isSetup && <Stepper steps={STEPS} step={step} lang="en" />}

      {shows(1) && (
        <>
          {!kindLocked && (
            <Panel icon={Users} title="Who are you?" hint="Companies can pick any number of districts or the whole country.">
              <KindChoice value={values.kind} onChange={(kind) => set({ kind })} />
            </Panel>
          )}
          <Panel icon={HardHat} title="What work do you do?" hint="Pick everything you do — clients search by these types.">
            <div data-engineer-types className="grid gap-2 sm:grid-cols-2">
              {ENGINEER_TYPES.map(({ key, nameEn, hintEn }) => {
                const isPicked = values.types.includes(key);
                return (
                  <button key={key} type="button" aria-pressed={isPicked} data-engineer-type={key} onClick={() => toggleType(key)} className={cn("flex items-start gap-2 rounded-xl border p-3 text-left transition-colors", isPicked ? "border-primary bg-primary-soft ring-1 ring-primary" : "border-border bg-surface hover:border-primary")}>
                    <span className={cn("mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border", isPicked ? "border-primary bg-primary text-primary-foreground" : "border-border")}>{isPicked && <Check className="h-3.5 w-3.5" aria-hidden="true" />}</span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">{nameEn}</span>
                      <span className="block text-xs text-muted">{hintEn}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            {errors.types && <p className="text-sm text-danger">{errors.types}</p>}
          </Panel>
          <Panel icon={Contact} title={isCompany ? "Company details" : "Your details"} hint="Clients see this name and call this number.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input id="engineerName" label={isCompany ? "Company name" : "Name"} value={values.name} onChange={change("name")} error={errors.name} className="sm:col-span-2" />
              {isCompany && <Input id="engineerContact" label="Contact person (optional)" value={values.contactName} onChange={change("contactName")} className="sm:col-span-2" />}
              <Input id="engineerPhone" type="tel" inputMode="tel" label="Mobile number" placeholder="01XXXXXXXXX" value={values.phone} onChange={change("phone")} error={errors.phone} />
              <Input id="engineerWhatsapp" type="tel" inputMode="tel" label="WhatsApp (if different)" placeholder="Leave empty to use the number above" value={values.whatsapp} onChange={change("whatsapp")} error={errors.whatsapp} />
            </div>
          </Panel>
        </>
      )}

      {shows(2) && (
        <Panel icon={MapPinned} title="Which districts do you work in?" hint={isCompany ? "Tick below if you work across the whole country." : `Individuals can pick up to ${MAX_INDIVIDUAL_DISTRICTS} districts.`}>
          {isCompany && <Checkbox id="engineerAll" label="We work across Bangladesh" checked={values.allDistricts} onChange={(e) => set({ allDistricts: e.target.checked })} />}
          {!(isCompany && values.allDistricts) && (
            <>
              <Select id="engineerDistrictAdd" label="Add a district" placeholder="Select" options={DISTRICT_OPTIONS_EN.filter(({ value }) => !values.districts.includes(value))} value="" onChange={(e) => addDistrict(e.target.value)} disabled={!isCompany && values.districts.length >= MAX_INDIVIDUAL_DISTRICTS} />
              <div data-engineer-districts className="flex flex-wrap gap-2">
                {values.districts.map((district) => (
                  <button key={district} type="button" onClick={() => setValues((prev) => ({ ...prev, districts: prev.districts.filter((item) => item !== district) }))} className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-primary-soft px-3 text-sm font-medium text-primary" aria-label={`Remove ${district}`}>
                    {district}
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </>
          )}
          {errors.districts && <p className="text-sm text-danger">{errors.districts}</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            <Select id="engineerOfficeDistrict" label="Office district (optional)" placeholder="Select" options={DISTRICT_OPTIONS_EN} value={values.officeDistrict} onChange={change("officeDistrict")} />
            <Input id="engineerOffice" label="Office address (optional)" value={values.officeAddress} onChange={change("officeAddress")} />
          </div>
        </Panel>
      )}

      {!isSetup && (
        <>
          <Panel icon={Camera} title="Photo and introduction" hint="Your photo or your company logo.">
            <MultiImageUpload target="engineer" photos={photo} onChange={setPhoto} onBusyChange={setIsUploading} max={1} hasCover={false} lang="en" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input id="engineerExperience" type="number" inputMode="numeric" min="0" max="70" label="Years of experience" value={values.experienceYears} onChange={change("experienceYears")} />
              {isCompany ? (
                <div className="flex flex-col gap-1.5">
                  <span className="text-sm font-medium">Team size</span>
                  <Link href="/engineer/team" data-profile-team-link className="flex min-h-11 items-center justify-between gap-2 rounded-md border border-input bg-surface px-3 text-sm shadow-input hover:border-primary/40">
                    <span>{profile?.teamSize ? `${profile.teamSize} people` : "Not set"}</span>
                    <span className="font-semibold text-primary">Manage on Team →</span>
                  </Link>
                </div>
              ) : (
                <Input id="engineerTeam" type="number" inputMode="numeric" min="1" label="Team size" value={values.teamSize} onChange={change("teamSize")} />
              )}
            </div>
            <Textarea id="engineerAbout" label="About you or your company" rows={4} maxLength={1000} placeholder="What kind of work you do, what you do best, how many projects you have finished" value={values.about} onChange={change("about")} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input id="engineerWebsite" label="Website (optional)" placeholder="example.com" value={values.website} onChange={change("website")} />
              <Input id="engineerFacebook" label="Facebook page (optional)" placeholder="facebook.com/…" value={values.facebook} onChange={change("facebook")} />
            </div>
          </Panel>
          {/* কাগজ এখন Verification পাতায় — ফাইলসহ, অবস্থা দেখা যায় */}
          <Link href="/engineer/verification" data-verification-link className="flex items-center gap-3 rounded-2xl border border-primary/15 bg-linear-to-r from-primary-soft to-primary-soft/40 p-4 shadow-card transition-colors hover:border-primary/40">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-primary to-sidebar-end text-primary-foreground">
              <BadgeCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-bold">{profile?.isVerified ? "Verified ✓" : "Get verified"}</span>
              <span className="block text-sm text-muted">{profile?.isVerified ? "Manage your NID and work documents." : "NID and IEB, IAB, RAJUK or trade licence — private, checked by Grihox."}</span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          </Link>
        </>
      )}

      <div data-form-actions className="sticky bottom-0 z-20 -mx-4 flex gap-3 border-t border-border bg-surface/95 px-4 py-3 backdrop-blur sm:static sm:mx-0 sm:justify-end sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
        {isSetup && step > 1 && (
          <Button type="button" variant="outline" size="lg" onClick={() => goTo(step - 1)}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </Button>
        )}
        <Button type="submit" size="lg" isLoading={isLoading} disabled={isUploading} className="flex-1 sm:flex-none">
          {isSetup && step < STEPS.length ? (
            <>
              Next
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          ) : isSetup ? (
            "Create profile"
          ) : (
            "Save"
          )}
        </Button>
      </div>
    </form>
  );
};

export default EngineerProfileForm;
