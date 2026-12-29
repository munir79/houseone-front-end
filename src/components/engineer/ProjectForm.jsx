"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Banknote, BookOpenText, Camera, Check, CircleCheck, Circle, Eye, FolderKanban, History, ImagePlus, Layers, MapPin, Plus, Ruler, Video } from "lucide-react";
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
import { DISTRICT_OPTIONS_EN } from "@/lib/districts";
import { MATERIAL_SUGGESTIONS_EN, MAX_PROJECT_PHOTOS, PROJECT_KINDS_EN, PROJECT_USES_EN, projectKindEn } from "@/lib/engineerOptions";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { useCreateProjectMutation, useUpdateProjectMutation } from "@/redux/features/engineer/engineerApi";

const MAX_MATERIALS = 12;
const THIS_YEAR = new Date().getFullYear();
const STEPS = ["Basics", "Photos", "Story", "Review"];
// নতুন প্রকল্পের খসড়া — এই browser এ; Publish বা বাদ দিলে মোছে
const DRAFT_KEY = "houseone_project_draft";
const GOOD_PHOTOS = 5;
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

// কিছুই লেখা হয়নি — খসড়া রাখার মানে নেই
const isEmptyDraft = (values, photos) => !photos.length && !values.title.trim() && !values.areaName.trim() && !values.description.trim();

const readDraft = () => {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    const draft = raw ? JSON.parse(raw) : null;
    return draft && typeof draft.values === "object" && !isEmptyDraft({ ...initialOf(null), ...draft.values }, draft.photos ?? []) ? draft : null;
  } catch {
    return null;
  }
};
const clearDraft = () => {
  try {
    window.localStorage.removeItem(DRAFT_KEY);
  } catch {
    // খসড়া রাখা না গেলেও চলে
  }
};

// ============================================================
// Project strength — ১০০ এর মধ্যে; কোনটা বাকি নাম ধরে (Insights এর টিপসের সাথে মিল রেখে ৫টা ছবি)
// ============================================================
export const strengthOf = (values, photos) => {
  const checks = [
    { key: "photos", points: 30, got: Math.min(photos.length, GOOD_PHOTOS) * 6, tip: photos.length < GOOD_PHOTOS ? `Add ${GOOD_PHOTOS - photos.length} more ${GOOD_PHOTOS - photos.length === 1 ? "photo" : "photos"} (5 or more)` : null, step: 2 },
    { key: "story", points: 20, got: values.description.trim().length >= 120 ? 20 : values.description.trim() ? 10 : 0, tip: values.description.trim().length < 120 ? "Tell a bit more about what you did" : null, step: 3 },
    { key: "challenge", points: 10, got: values.challenge.trim() ? 10 : 0, tip: values.challenge.trim() ? null : "Write the challenge you faced", step: 3 },
    { key: "solution", points: 10, got: values.solution.trim() ? 10 : 0, tip: values.solution.trim() ? null : "Write how you solved it", step: 3 },
    { key: "video", points: 10, got: values.video.trim() ? 10 : 0, tip: values.video.trim() ? null : "Add a YouTube or Facebook video", step: 2 },
    { key: "size", points: 10, got: values.floors || values.sqft || values.durationMonths ? 10 : 0, tip: values.floors || values.sqft || values.durationMonths ? null : "Add floors, size or months taken", step: 3 },
    { key: "materials", points: 5, got: values.materials.length ? 5 : 0, tip: values.materials.length ? null : "Pick special materials you used", step: 3 },
    { key: "cost", points: 5, got: values.costAmount ? 5 : 0, tip: values.costAmount ? null : "Add the cost (you can hide it)", step: 4 },
  ];
  return { score: checks.reduce((sum, { got }) => sum + got, 0), checks };
};

const strengthLabel = (score) => (score >= 80 ? "Strong" : score >= 50 ? "Good" : "Basic");

// উপরে — ধাপ আর strength এর দাগ; বদলানোর সময় যেকোনো ধাপে চাপা যায়
const StepHeader = ({ step, reached, canJump, onJump, strength }) => (
  <div data-project-steps className="flex flex-col gap-3 rounded-xl border border-primary/12 bg-surface p-3 shadow-card">
    <ol className="flex items-center gap-1.5" aria-label="Steps">
      {STEPS.map((label, index) => {
        const number = index + 1;
        const isCurrent = number === step;
        const isDone = number < step || (canJump && number !== step);
        const isOpen = canJump || number <= reached;
        return (
          <li key={label} className={cn("flex items-center gap-1.5", number === step ? "shrink-0" : "min-w-0", index < STEPS.length - 1 && "flex-1")}>
            <button type="button" data-step-tab={number} aria-current={isCurrent ? "step" : undefined} disabled={!isOpen} onClick={() => onJump(number)} className="flex min-w-0 items-center gap-1.5 rounded-md disabled:cursor-not-allowed">
              <span className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors", isCurrent ? "bg-primary text-primary-foreground ring-3 ring-primary/20" : number < step ? "bg-primary/85 text-primary-foreground" : "border border-border bg-surface text-muted")}>
                {number < step && !isCurrent ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : number}
              </span>
              <span className={cn("text-xs font-semibold whitespace-nowrap", isCurrent ? "text-foreground" : "hidden truncate text-muted @md:inline", isDone && !isCurrent && "text-primary")}>{label}</span>
            </button>
            {index < STEPS.length - 1 && <span className={cn("h-0.5 min-w-3 flex-1 rounded-full", number < step ? "bg-primary" : "bg-border")} aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
    <div data-project-strength={strength.score} className="flex items-center gap-2">
      <span className="text-xs font-semibold text-muted">Strength</span>
      <span className="h-2 flex-1 overflow-hidden rounded-full bg-chart-track/50" aria-hidden="true">
        <span className={cn("block h-full rounded-full transition-[width] duration-500", strength.score >= 80 ? "bg-success" : strength.score >= 50 ? "bg-primary" : "bg-warning")} style={{ width: `${strength.score}%` }} />
      </span>
      <span className="text-xs font-bold tabular-nums">
        {strength.score}/100 · {strengthLabel(strength.score)}
      </span>
    </div>
  </div>
);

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
  const custom = value.filter((item) => !MATERIAL_SUGGESTIONS_EN.includes(item));
  return (
    <div className="flex flex-col gap-3">
      <div data-materials className="flex flex-wrap gap-2">
        {[...MATERIAL_SUGGESTIONS_EN, ...custom].map((item) => {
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
        <Input id="materialDraft" aria-label="Add another material" placeholder="Type something else" maxLength={40} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add())} className="flex-1" />
        <Button type="button" variant="outline" onClick={add} aria-label="Add">
          <Plus className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
};

// ছবির ধাপের টিপস — কী ধরনের ছবি কাজ করে
const PHOTO_TIPS = ["Outside — the whole building", "Inside — rooms and finish", "Details — stairs, tiles, fittings", "Before and after"];

// public পাতায় যেমন দেখাবে — cover, নাম, ধরন, জায়গা, গল্পের শুরু
const ProjectPreview = ({ values, photos }) => (
  <section data-project-preview className="flex flex-col gap-2">
    <p className="flex items-center gap-1.5 text-sm font-bold text-primary">
      <Eye className="h-4 w-4" aria-hidden="true" />
      How clients will see it
    </p>
    <article className="overflow-hidden rounded-xl border border-border bg-surface shadow-card">
      {photos[0] ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photos[0].url.replace("/upload/", "/upload/c_fill,w_720,h_400,g_auto,q_auto,f_auto/")} alt="" className="aspect-9/5 w-full object-cover" />
      ) : (
        <span className="flex aspect-9/5 w-full items-center justify-center bg-primary-soft text-primary">
          <Camera className="h-8 w-8" aria-hidden="true" />
        </span>
      )}
      <div className="flex flex-col gap-1.5 p-3">
        <h3 className="font-bold wrap-break-word">{values.title || "Project name"}</h3>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
          <span className="font-semibold text-primary">{projectKindEn(values.kind)}</span>
          <span className="flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            {[values.areaName, values.district].filter(Boolean).join(", ") || "Area, district"}
          </span>
          <span>{values.year}</span>
          <span>{values.status === "ongoing" ? "Ongoing" : "Completed"}</span>
          <span className="flex items-center gap-1">
            <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
            {photos.length}
          </span>
          {values.video && (
            <span className="flex items-center gap-1">
              <Video className="h-3.5 w-3.5" aria-hidden="true" />
              Video
            </span>
          )}
        </p>
        {values.description && <p className="line-clamp-3 text-sm text-muted">{values.description}</p>}
      </div>
    </article>
  </section>
);

// ============================================================
// একটা প্রকল্প — ৪ ধাপে: Basics → Photos → Story → Review
// নতুন হলে ধাপে ধাপে (খসড়া এই browser এ জমা থাকে), বদলানোর সময় যেকোনো ধাপে চাপা আর যেকোনো ধাপ থেকে Save
// onDone(project, isNew) — সেভের পরে; onCancel — বাতিল
// ============================================================
const ProjectForm = ({ project, onDone, onCancel }) => {
  const isEdit = Boolean(project);
  // নতুন প্রকল্পে আগের খসড়া থাকলে সেখান থেকে
  const [restored] = useState(() => (isEdit ? null : readDraft()));
  const [values, setValues] = useState(() => (restored ? { ...initialOf(null), ...restored.values } : initialOf(project)));
  const [photos, setPhotos] = useState(() => restored?.photos ?? project?.photos ?? []);
  const [step, setStep] = useState(1);
  const [reached, setReached] = useState(1);
  const [isDraftNote, setIsDraftNote] = useState(Boolean(restored));
  const [isUploading, setIsUploading] = useState(false);
  const [errors, setErrors] = useState({});
  const topRef = useRef(null);
  const [createProject, { isLoading: isCreating }] = useCreateProjectMutation();
  const [updateProject, { isLoading: isUpdating }] = useUpdateProjectMutation();
  const strength = strengthOf(values, photos);
  const isSaving = isCreating || isUpdating;

  // খসড়া জমা — শুধু নতুন প্রকল্পে
  useEffect(() => {
    if (isEdit) return;
    if (isEmptyDraft(values, photos)) return;
    try {
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify({ values, photos, at: Date.now() }));
    } catch {
      // জায়গা না থাকলেও ফর্ম চলে
    }
  }, [isEdit, values, photos]);

  const set = (patch) => setValues((prev) => ({ ...prev, ...patch }));
  const change = (field) => (e) => {
    set({ [field]: e.target.value });
    setErrors(({ [field]: removed, ...rest }) => rest);
  };

  const errorsOf = (number) => {
    const next = {};
    if (number === 1) {
      if (!values.title.trim()) next.title = "Enter the project name";
      if (!values.district) next.district = "Select a district";
      if (!values.areaName.trim()) next.areaName = "Enter the area";
      if (!/^\d{4}$/.test(values.year) || Number(values.year) < 1970 || Number(values.year) > THIS_YEAR + 1) next.year = "Enter a valid year";
    }
    if (number === 2) {
      if (photos.length === 0) next.photos = "Add at least one photo";
      if (values.video && !/(youtube\.com|youtu\.be|facebook\.com|fb\.watch)/i.test(values.video)) next.video = "Only YouTube or Facebook video links";
    }
    if (number === 3 && !values.description.trim()) next.description = "Describe the work you did";
    return next;
  };

  // একটা ধাপ ঠিক আছে কি না — ভুল থাকলে সেই ধাপেই দেখায়
  const check = (numbers) => {
    for (const number of numbers) {
      const next = errorsOf(number);
      if (Object.keys(next).length) {
        setErrors(next);
        setStep(number);
        toast.error(Object.values(next)[0]);
        return false;
      }
    }
    setErrors({});
    return true;
  };

  const goTo = (number) => {
    setStep(number);
    setReached((prev) => Math.max(prev, number));
    topRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  };
  const next = () => check([step]) && goTo(step + 1);

  const discardDraft = () => {
    clearDraft();
    setValues(initialOf(null));
    setPhotos([]);
    setIsDraftNote(false);
    goTo(1);
    setReached(1);
  };

  const save = async () => {
    if (!check([1, 2, 3])) return;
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
      const result = isEdit ? await updateProject({ id: project._id, ...body }).unwrap() : await createProject(body).unwrap();
      if (!isEdit) clearDraft();
      toast.success(isEdit ? "Project saved" : "Project published");
      onDone?.(result?.data ?? null, !isEdit);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not save. Please try again."));
    }
  };

  const tips = strength.checks.filter(({ tip }) => tip);

  return (
    <form
      data-project-form
      onSubmit={(e) => {
        e.preventDefault();
        if (step < STEPS.length && !isEdit) next();
        else save();
      }}
      noValidate
      className="@container flex min-w-0 flex-col gap-4"
    >
      <div ref={topRef} className="scroll-mt-4" />
      <StepHeader step={step} reached={reached} canJump={isEdit} strength={strength} onJump={(number) => (isEdit || number <= reached ? goTo(number) : null)} />

      {isDraftNote && (
        <p data-draft-restored className="flex items-center gap-2 rounded-lg border border-info/25 bg-info-soft/70 px-3 py-2 text-sm text-info-foreground">
          <History className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="min-w-0 flex-1">Draft restored — continue where you left off.</span>
          <button type="button" data-draft-discard onClick={discardDraft} className="shrink-0 font-semibold underline">
            Start over
          </button>
        </p>
      )}

      {step === 1 && (
        <>
          <Panel icon={FolderKanban} title="Which project?" hint="Name it the way a client would search, e.g. 6-storey house in Mirpur.">
            <Input id="projectTitle" label="Project name" placeholder="e.g. 6-storey residential building in Mirpur" maxLength={100} value={values.title} onChange={change("title")} error={errors.title} />
            <Choice name="kind" options={PROJECT_KINDS_EN} value={values.kind} onChange={(kind) => set({ kind })} />
            <Choice name="use" options={PROJECT_USES_EN} value={values.use} onChange={(use) => set({ use })} columns="grid-cols-1 sm:grid-cols-3" />
          </Panel>
          <Panel icon={MapPin} title="Where and when">
            <div className="grid gap-4 sm:grid-cols-2">
              <Select id="projectDistrict" label="District" placeholder="Select" options={DISTRICT_OPTIONS_EN} value={values.district} onChange={change("district")} error={errors.district} />
              <Input id="projectArea" label="Area" placeholder="e.g. Mirpur 10" maxLength={60} value={values.areaName} onChange={change("areaName")} error={errors.areaName} />
              <Input id="projectYear" type="number" inputMode="numeric" label="Year" value={values.year} onChange={change("year")} error={errors.year} />
              <Select id="projectStatus" label="Status" options={[{ value: "done", label: "Completed" }, { value: "ongoing", label: "Ongoing" }]} value={values.status} onChange={change("status")} />
            </div>
          </Panel>
        </>
      )}

      {step === 2 && (
        <Panel icon={ImagePlus} title="Photos and video" hint={`Up to ${MAX_PROJECT_PHOTOS} photos — tap the star to pick the cover.`}>
          <ul data-photo-tips className="grid grid-cols-2 gap-2 @xl:grid-cols-4">
            {PHOTO_TIPS.map((tip) => (
              <li key={tip} className="flex items-start gap-1.5 rounded-lg bg-surface/80 px-2.5 py-2 text-xs text-muted">
                <Camera className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                {tip}
              </li>
            ))}
          </ul>
          <MultiImageUpload
            target="engineer"
            photos={photos}
            onChange={(next) => {
              setPhotos(next);
              setErrors(({ photos: removed, ...rest }) => rest);
            }}
            onBusyChange={setIsUploading}
            max={MAX_PROJECT_PHOTOS}
            lang="en"
          />
          <p className={cn("text-sm", errors.photos ? "text-danger" : photos.length >= GOOD_PHOTOS ? "text-success-foreground" : "text-muted")}>
            {errors.photos ?? (photos.length >= GOOD_PHOTOS ? `${photos.length} photos — great, clients see the full job.` : `${photos.length} of ${GOOD_PHOTOS} recommended photos.`)}
          </p>
          <Input id="projectVideo" label="Video link (optional)" placeholder="https://youtu.be/…" value={values.video} onChange={change("video")} error={errors.video} />
          <p className="-mt-2 text-xs text-muted">Upload the video to YouTube or Facebook, then paste the link here.</p>
        </Panel>
      )}

      {step === 3 && (
        <>
          <Panel icon={BookOpenText} title="The story of the project" hint="What you did, what the challenge was and how you solved it — this is what builds trust.">
            <Textarea id="projectDescription" label="What you did" rows={4} maxLength={2000} value={values.description} onChange={change("description")} error={errors.description} />
            <Textarea id="projectChallenge" label="Challenge (optional)" rows={3} maxLength={1500} placeholder="e.g. soft soil, an old building next door, a narrow road" value={values.challenge} onChange={change("challenge")} />
            <Textarea id="projectSolution" label="Solution (optional)" rows={3} maxLength={1500} placeholder="e.g. pile foundation, shoring to protect the next building" value={values.solution} onChange={change("solution")} />
          </Panel>
          <Panel icon={Ruler} title="Size, time and team (optional)">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <Input id="projectKatha" type="number" inputMode="decimal" min="0" label="Land (katha)" value={values.landKatha} onChange={change("landKatha")} />
              <Input id="projectFloors" type="number" inputMode="numeric" min="0" label="Floors" value={values.floors} onChange={change("floors")} />
              <Input id="projectSqft" type="number" inputMode="numeric" min="0" label="Total sq ft" value={values.sqft} onChange={change("sqft")} />
              <Input id="projectMonths" type="number" inputMode="numeric" min="0" label="Months taken" value={values.durationMonths} onChange={change("durationMonths")} />
              <Input id="projectTeam" type="number" inputMode="numeric" min="0" label="Team size" value={values.teamSize} onChange={change("teamSize")} />
            </div>
          </Panel>
          <Panel icon={Layers} title="Special materials (optional)" hint="Materials or methods you used — pick or type your own.">
            <MaterialsPicker value={values.materials} onChange={(update) => setValues((prev) => ({ ...prev, materials: update(prev.materials) }))} />
          </Panel>
        </>
      )}

      {step === 4 && (
        <>
          <Panel icon={Banknote} title="Cost (optional)" hint="Untick if you do not want to show it — then only you can see it.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input id="projectCost" type="number" inputMode="numeric" min="0" label="Cost (taka)" value={values.costAmount} onChange={change("costAmount")} />
              <Select id="projectCostPer" label="Basis" options={[{ value: "total", label: "Total cost" }, { value: "sqft", label: "Per sq ft" }]} value={values.costPer} onChange={change("costPer")} />
            </div>
            <Checkbox id="projectCostShown" label="Show the cost publicly" checked={values.costShown} onChange={(e) => set({ costShown: e.target.checked })} />
          </Panel>
          <div className="grid gap-4 @xl:grid-cols-2">
            <ProjectPreview values={values} photos={photos} />
            {/* কী আছে, কী বাকি — চাপলে সেই ধাপে */}
            <section data-strength-list className="flex flex-col gap-2">
              <p className="text-sm font-bold text-primary">
                Project strength · {strength.score}/100 · {strengthLabel(strength.score)}
              </p>
              <ul className="flex flex-col gap-1.5 rounded-xl border border-border bg-surface p-3 shadow-card">
                {strength.checks.map((item) => (
                  <li key={item.key}>
                    <button type="button" data-strength-item={item.key} onClick={() => goTo(item.step)} className="flex w-full items-center gap-2 rounded-md px-1.5 py-1 text-left text-sm hover:bg-primary-soft/60">
                      {item.got === item.points ? <CircleCheck className="h-4 w-4 shrink-0 text-success" aria-hidden="true" /> : <Circle className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />}
                      <span className={cn("min-w-0 flex-1", item.got === item.points ? "text-muted line-through decoration-muted/40" : "font-medium")}>{item.tip ?? { photos: "5+ photos", story: "Full story", challenge: "Challenge", solution: "Solution", video: "Video", size: "Size or time", materials: "Materials", cost: "Cost" }[item.key]}</span>
                      <span className="shrink-0 text-xs text-muted tabular-nums">+{item.points - item.got}</span>
                    </button>
                  </li>
                ))}
              </ul>
              {tips.length === 0 && <p className="text-sm text-success-foreground">Everything is filled — this is a strong project.</p>}
            </section>
          </div>
        </>
      )}

      {/* নিচে আটকানো — Back / Next, শেষ ধাপে Publish; বদলানোর সময় সবসময় Save */}
      <div data-form-actions className="sticky bottom-0 z-20 -mx-4 -mb-5 flex items-center gap-2 border-t border-border bg-canvas/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        {step > 1 ? (
          <Button type="button" variant="secondary" size="lg" data-step-back onClick={() => goTo(step - 1)}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Back</span>
          </Button>
        ) : (
          <Button type="button" variant="secondary" size="lg" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <span className="flex-1 text-center text-xs text-muted tabular-nums">
          Step {step} of {STEPS.length}
        </span>
        {isEdit && step < STEPS.length && (
          <Button type="button" variant="secondary" size="lg" data-step-next onClick={next}>
            <span className="hidden sm:inline">Next</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        )}
        {isEdit || step === STEPS.length ? (
          <Button type="button" size="lg" data-project-save isLoading={isSaving} disabled={isUploading} onClick={save}>
            {isEdit ? "Save" : "Publish"}
          </Button>
        ) : (
          <Button type="submit" size="lg" data-step-next disabled={isUploading}>
            Next
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        )}
      </div>
    </form>
  );
};

export default ProjectForm;
