"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { Choice } from "@/components/booking/BookingForm";
import { Panel } from "@/components/provider/FormParts";
import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import Input from "@/components/ui/Input";
import MultiImageUpload from "@/components/ui/MultiImageUpload";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import { cn } from "@/lib/cn";
import { DISTRICT_OPTIONS } from "@/lib/districts";
import { MATERIAL_SUGGESTIONS, MAX_PROJECT_PHOTOS, PROJECT_KINDS, PROJECT_USES } from "@/lib/engineerOptions";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { useCreateProjectMutation, useUpdateProjectMutation } from "@/redux/features/engineer/engineerApi";

const MAX_MATERIALS = 12;
const THIS_YEAR = new Date().getFullYear();
const numberOrNull = (value) => (value === "" || value === null || value === undefined ? null : Number(value));
const textOf = (value) => (value === null || value === undefined ? "" : String(value));

const initialOf = (project) => ({
  title: project?.title ?? "",
  kind: project?.kind ?? "new_building",
  use: project?.use ?? "home",
  district: project?.district ?? "",
  areaName: project?.areaName ?? "",
  year: textOf(project?.year ?? THIS_YEAR),
  status: project?.status ?? "done",
  landKatha: textOf(project?.landKatha),
  floors: textOf(project?.floors),
  sqft: textOf(project?.sqft),
  video: project?.video?.url ?? "",
  description: project?.description ?? "",
  challenge: project?.challenge ?? "",
  solution: project?.solution ?? "",
  durationMonths: textOf(project?.durationMonths),
  teamSize: textOf(project?.teamSize),
  materials: project?.materials ?? [],
  costAmount: textOf(project?.cost?.amount),
  costPer: project?.cost?.per ?? "total",
  costShown: project?.cost?.isShown ?? true,
});

// বিশেষ মাল — চেনা নাম চেপে বাছা, নিজেও লেখা
const MaterialsPicker = ({ value, onChange }) => {
  const [draft, setDraft] = useState("");
  // onChange আগের তালিকা থেকে বদলায় — পরপর চাপলেও কোনোটা হারায় না
  const toggle = (item) => onChange((prev) => (prev.includes(item) ? prev.filter((one) => one !== item) : prev.length < MAX_MATERIALS ? [...prev, item] : prev));
  const add = () => {
    const item = draft.trim().slice(0, 40);
    if (item) onChange((prev) => (prev.includes(item) || prev.length >= MAX_MATERIALS ? prev : [...prev, item]));
    setDraft("");
  };
  const custom = value.filter((item) => !MATERIAL_SUGGESTIONS.includes(item));
  return (
    <div className="flex flex-col gap-3">
      <div data-materials className="flex flex-wrap gap-2">
        {[...MATERIAL_SUGGESTIONS, ...custom].map((item) => {
          const isOn = value.includes(item);
          return (
            <button key={item} type="button" aria-pressed={isOn} onClick={() => toggle(item)} className={cn("inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3 text-sm font-medium", isOn ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface hover:border-primary")}>
              {isOn && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
              {item}
            </button>
          );
        })}
      </div>
      <div className="flex gap-2">
        <Input id="materialDraft" aria-label="অন্য মাল লিখুন" placeholder="অন্য কিছু লিখুন" maxLength={40} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add())} className="flex-1" />
        <Button type="button" variant="outline" onClick={add} aria-label="যোগ করুন">
          <Plus className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
};

// একটা প্রকল্প — কাজের গল্প; নতুন বা বদলানো
const ProjectForm = ({ project }) => {
  const router = useRouter();
  const [values, setValues] = useState(() => initialOf(project));
  const [photos, setPhotos] = useState(project?.photos ?? []);
  const [isUploading, setIsUploading] = useState(false);
  const [errors, setErrors] = useState({});
  const [createProject, { isLoading: isCreating }] = useCreateProjectMutation();
  const [updateProject, { isLoading: isUpdating }] = useUpdateProjectMutation();

  const set = (patch) => setValues((prev) => ({ ...prev, ...patch }));
  const change = (field) => (e) => {
    set({ [field]: e.target.value });
    setErrors(({ [field]: removed, ...rest }) => rest);
  };

  const validate = () => {
    const next = {};
    if (!values.title.trim()) next.title = "প্রকল্পের নাম লিখুন";
    if (!values.district) next.district = "জেলা বাছুন";
    if (!values.areaName.trim()) next.areaName = "এলাকা লিখুন";
    if (!/^\d{4}$/.test(values.year) || Number(values.year) < 1970 || Number(values.year) > THIS_YEAR + 1) next.year = "সঠিক সাল লিখুন";
    if (photos.length === 0) next.photos = "অন্তত একটা ছবি দিন";
    if (!values.description.trim()) next.description = "কী কাজ করেছেন — লিখুন";
    if (values.video && !/(youtube\.com|youtu\.be|facebook\.com|fb\.watch)/i.test(values.video)) next.video = "শুধু YouTube বা Facebook ভিডিওর link";
    setErrors(next);
    if (Object.keys(next).length > 0) toast.error(Object.values(next)[0]);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    const body = {
      title: values.title,
      kind: values.kind,
      use: values.use,
      district: values.district,
      areaName: values.areaName,
      year: Number(values.year),
      status: values.status,
      landKatha: numberOrNull(values.landKatha),
      floors: numberOrNull(values.floors),
      sqft: numberOrNull(values.sqft),
      photos,
      video: values.video,
      description: values.description,
      challenge: values.challenge,
      solution: values.solution,
      durationMonths: numberOrNull(values.durationMonths),
      teamSize: numberOrNull(values.teamSize),
      materials: values.materials,
      cost: { amount: numberOrNull(values.costAmount), per: values.costPer, isShown: values.costShown },
    };
    try {
      if (project) await updateProject({ id: project._id, ...body }).unwrap();
      else await createProject(body).unwrap();
      toast.success(project ? "প্রকল্প সেভ হয়েছে" : "প্রকল্প যোগ হয়েছে");
      router.push("/engineer/projects");
    } catch (err) {
      toast.error(getErrorMessage(err, "সেভ হয়নি। আবার চেষ্টা করুন।"));
    }
  };

  return (
    <form data-project-form onSubmit={handleSubmit} noValidate className="flex min-w-0 flex-col gap-4">
      <Panel title="কোন প্রকল্প?">
        <Input id="projectTitle" label="প্রকল্পের নাম" placeholder="যেমন: মিরপুরে ৬ তলা আবাসিক ভবন" maxLength={100} value={values.title} onChange={change("title")} error={errors.title} />
        <Choice name="kind" options={PROJECT_KINDS} value={values.kind} onChange={(kind) => set({ kind })} />
        <Choice name="use" options={PROJECT_USES} value={values.use} onChange={(use) => set({ use })} columns="grid-cols-1 sm:grid-cols-3" />
      </Panel>

      <Panel title="কোথায়, কবে">
        <div className="grid gap-4 sm:grid-cols-2">
          <Select id="projectDistrict" label="জেলা" placeholder="বাছুন" options={DISTRICT_OPTIONS} value={values.district} onChange={change("district")} error={errors.district} />
          <Input id="projectArea" label="এলাকা" placeholder="যেমন: মিরপুর ১০" maxLength={60} value={values.areaName} onChange={change("areaName")} error={errors.areaName} />
          <Input id="projectYear" type="number" inputMode="numeric" label="সাল" value={values.year} onChange={change("year")} error={errors.year} />
          <Select id="projectStatus" label="অবস্থা" options={[{ value: "done", label: "শেষ হয়েছে" }, { value: "ongoing", label: "কাজ চলছে" }]} value={values.status} onChange={change("status")} />
        </div>
      </Panel>

      <Panel title="ছবি ও ভিডিও" hint={`সর্বোচ্চ ${MAX_PROJECT_PHOTOS}টা ছবি — প্রথমটা cover। ভিডিও YouTube বা Facebook এ তুলে link দিন।`}>
        <MultiImageUpload target="engineer" photos={photos} onChange={setPhotos} onBusyChange={setIsUploading} max={MAX_PROJECT_PHOTOS} />
        {errors.photos && <p className="text-sm text-danger">{errors.photos}</p>}
        <Input id="projectVideo" label="ভিডিওর link (ঐচ্ছিক)" placeholder="https://youtu.be/…" value={values.video} onChange={change("video")} error={errors.video} />
      </Panel>

      <Panel title="কাজের গল্প" hint="কী করেছেন, কী সমস্যা ছিল, কীভাবে সামলালেন — মানুষ এটা পড়েই ভরসা পান।">
        <Textarea id="projectDescription" label="কী কাজ করেছেন" rows={4} maxLength={2000} value={values.description} onChange={change("description")} error={errors.description} />
        <Textarea id="projectChallenge" label="চ্যালেঞ্জ — কী সমস্যা ছিল (ঐচ্ছিক)" rows={3} maxLength={1500} placeholder="যেমন: নরম মাটি, পাশে পুরনো বাড়ি, সরু রাস্তা" value={values.challenge} onChange={change("challenge")} />
        <Textarea id="projectSolution" label="সমাধান — কীভাবে সামলালেন (ঐচ্ছিক)" rows={3} maxLength={1500} placeholder="যেমন: পাইল ফাউন্ডেশন, শোরিং দিয়ে পাশের বাড়ি রক্ষা" value={values.solution} onChange={change("solution")} />
      </Panel>

      <Panel title="মাপ, সময় ও টিম (ঐচ্ছিক)">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <Input id="projectKatha" type="number" inputMode="decimal" min="0" label="জমি (কাঠা)" value={values.landKatha} onChange={change("landKatha")} />
          <Input id="projectFloors" type="number" inputMode="numeric" min="0" label="কত তলা" value={values.floors} onChange={change("floors")} />
          <Input id="projectSqft" type="number" inputMode="numeric" min="0" label="মোট বর্গফুট" value={values.sqft} onChange={change("sqft")} />
          <Input id="projectMonths" type="number" inputMode="numeric" min="0" label="কত মাস লেগেছে" value={values.durationMonths} onChange={change("durationMonths")} />
          <Input id="projectTeam" type="number" inputMode="numeric" min="0" label="টিমে কতজন" value={values.teamSize} onChange={change("teamSize")} />
        </div>
      </Panel>

      <Panel title="বিশেষ মাল (ঐচ্ছিক)" hint="কোন মাল বা পদ্ধতি ব্যবহার করেছেন — বাছুন বা নিজে লিখুন।">
        <MaterialsPicker value={values.materials} onChange={(update) => setValues((prev) => ({ ...prev, materials: update(prev.materials) }))} />
      </Panel>

      <Panel title="খরচ (ঐচ্ছিক)" hint="দেখাতে না চাইলে চিহ্ন তুলে দিন — শুধু আপনি দেখবেন।">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input id="projectCost" type="number" inputMode="numeric" min="0" label="খরচ (টাকা)" value={values.costAmount} onChange={change("costAmount")} />
          <Select id="projectCostPer" label="হিসাব" options={[{ value: "total", label: "মোট খরচ" }, { value: "sqft", label: "প্রতি বর্গফুট" }]} value={values.costPer} onChange={change("costPer")} />
        </div>
        <Checkbox id="projectCostShown" label="খরচ সবাইকে দেখান" checked={values.costShown} onChange={(e) => set({ costShown: e.target.checked })} />
      </Panel>

      <div data-form-actions className="sticky bottom-0 z-20 -mx-4 flex gap-3 border-t border-border bg-surface/95 px-4 py-3 backdrop-blur sm:static sm:mx-0 sm:justify-end sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
        <Button type="button" variant="outline" size="lg" onClick={() => router.push("/engineer/projects")}>
          <X className="h-4 w-4" aria-hidden="true" />
          বাতিল
        </Button>
        <Button type="submit" size="lg" isLoading={isCreating || isUpdating} disabled={isUploading} className="flex-1 sm:flex-none">
          {project ? "সেভ করুন" : "প্রকল্প যোগ করুন"}
        </Button>
      </div>
    </form>
  );
};

export default ProjectForm;
