"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AlertTriangle, BadgeCheck, Check, Eye, FolderKanban, Images, Lock, MapPin, MessageSquareText, Plus, Sparkles, Star, Trash2, Wand2, Wrench, X } from "lucide-react";
import { toast } from "sonner";
import { EXAMPLES, fillTemplate } from "@/components/engineer/ResponseTemplates";
import { MistriAvatar } from "@/components/mistri/MistriCard";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Drawer, { useDrawerClose } from "@/components/ui/Drawer";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Skeleton from "@/components/ui/Skeleton";
import { BUILD_NEEDS } from "@/lib/buildOptions";
import { cn } from "@/lib/cn";
import { projectKindEn } from "@/lib/engineerOptions";
import { getErrorMessage } from "@/lib/getErrorMessage";
import PageNav from "@/components/provider/PageNav";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useCreateResponseTemplateMutation, useDeleteResponseTemplateMutation, useGetMyEngineerProfileQuery, useGetMyProjectsQuery, useGetResponseTemplatesQuery, useUpdateResponseTemplateMutation } from "@/redux/features/engineer/engineerApi";

const NAME_MAX = 30;
const TEXT_MAX = 300;
// backend এর মতোই — গ্রাহককে যায়, তাই নম্বর বা link নয়
const CONTACT_LEAK = /(\d[\s-]?){7,}|https?:\/\/|www\.|wa\.me|@/i;
const TOKENS = [
  { token: "{area}", label: "Client's area", icon: MapPin },
  { token: "{need}", label: "Work type", icon: Wrench },
];
// এর চেয়ে চওড়া হলে তালিকা আর editor পাশাপাশি; নইলে editor drawer এ
const SPLIT_MIN_WIDTH = 760;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const dayText = (value) => {
  const date = new Date(new Date(value).getTime() + 6 * 3600000);
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`;
};
const usageText = (template) => (template.usedCount ? `Used ${template.usedCount} ${template.usedCount === 1 ? "time" : "times"}${template.lastUsedAt ? ` · last ${dayText(template.lastUsedAt)}` : ""}` : "Not used yet");

const useIsWide = (ref) => {
  const [isWide, setIsWide] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const observer = new ResizeObserver(([entry]) => setIsWide(entry.contentRect.width >= SPLIT_MIN_WIDTH));
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return isWide;
};

// লেখার ভেতরে {area} / {need} রঙিন — পেছনে একই লেখার স্তর, শুধু চিহ্নগুলো রং করা
const highlight = (text) => text.split(/(\{area\}|\{need\})/).map((part, index) => (index % 2 ? <mark key={index} className="rounded-sm bg-accent/45 text-transparent shadow-[0_0_0_2px] shadow-accent/45">{part}</mark> : part));

const TokenTextarea = ({ value, onChange, textareaRef, hasError }) => {
  const backRef = useRef(null);
  const sync = (event) => {
    if (backRef.current) backRef.current.scrollTop = event.target.scrollTop;
  };
  const shared = "px-3 py-2.5 text-base leading-6 whitespace-pre-wrap wrap-break-word";
  return (
    <div className={cn("relative overflow-hidden rounded-md border bg-surface shadow-input transition-[border-color,box-shadow] focus-within:ring-3 focus-within:ring-primary/15", hasError ? "border-danger" : "border-input focus-within:border-primary")}>
      <div ref={backRef} aria-hidden="true" className={cn("pointer-events-none absolute inset-0 overflow-hidden text-transparent", shared)}>
        {highlight(value)}
        {"\n"}
      </div>
      <textarea ref={textareaRef} id="templateBody" aria-label="Template text" rows={6} maxLength={TEXT_MAX} value={value} onChange={(e) => onChange(e.target.value)} onScroll={sync} placeholder="Write your usual reply to a client…" className={cn("relative block w-full resize-none bg-transparent text-foreground outline-none placeholder:text-muted", shared)} />
    </div>
  );
};

const thumbOf = (project) => (project.photos?.[0]?.url ? project.photos[0].url.replace("/upload/", "/upload/c_fill,w_240,h_160,g_auto,q_auto,f_auto/") : "");

// portfolio থেকে প্রকল্প বাছা — সর্বোচ্চ ৩টা; কিছু না বাছলে Auto
const ProjectPicker = ({ picked, onChange, max, disabled }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [page, setPage] = useState(1);
  const { data } = useGetMyProjectsQuery({ state: "shown", page }, { skip: !isOpen });
  const list = data?.data;
  const ids = picked.map(({ _id }) => String(_id));
  const toggle = (project) =>
    onChange(ids.includes(String(project._id)) ? picked.filter(({ _id }) => String(_id) !== String(project._id)) : ids.length < max ? [...picked, { _id: project._id, title: project.title, kind: project.kind, cover: project.cover ?? thumbOf(project) }] : picked);

  return (
    <div data-template-projects className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-medium">Projects to show</span>
        <span className="text-xs font-semibold text-primary tabular-nums">{picked.length ? `${picked.length}/${max} picked` : "Auto"}</span>
      </div>
      {picked.length === 0 ? (
        <p data-projects-auto className="flex items-start gap-2 rounded-lg border border-dashed border-primary/30 bg-primary-soft/40 px-3 py-2 text-xs text-muted">
          <Wand2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span>
            <span className="font-semibold text-primary">Auto:</span> for each lead we pick up to {max} of your projects with the same work type. Or choose fixed ones.
          </span>
        </p>
      ) : (
        <ul className="grid grid-cols-3 gap-2">
          {picked.map((project) => (
            <li key={project._id} data-picked-project={project.title} className="relative overflow-hidden rounded-lg border border-border bg-surface">
              {project.cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={project.cover} alt="" className="aspect-3/2 w-full object-cover" />
              ) : (
                <span className="block aspect-3/2 w-full bg-primary-soft" />
              )}
              <span className="block truncate px-1.5 py-1 text-[11px] font-semibold">{project.title}</span>
              {!disabled && (
                <button type="button" aria-label={`Remove ${project.title}`} onClick={() => toggle(project)} className="absolute top-1 right-1 flex h-7 w-7 items-center justify-center rounded-md bg-surface/95 text-muted shadow-card hover:text-danger">
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {!disabled && (
        <button type="button" data-choose-projects aria-expanded={isOpen} onClick={() => setIsOpen((open) => !open)} className="flex w-fit items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
          <Images className="h-4 w-4" aria-hidden="true" />
          {isOpen ? "Done choosing" : picked.length ? "Change projects" : "Choose fixed projects"}
        </button>
      )}
      {isOpen && (
        <div className="flex flex-col gap-2 rounded-lg border border-border bg-background/60 p-2">
          {!list ? (
            <Skeleton className="h-24 w-full" />
          ) : list.projects.length === 0 ? (
            <p className="px-1 py-2 text-sm text-muted">
              No projects in your portfolio yet —{" "}
              <Link href="/engineer/projects" className="font-semibold text-primary hover:underline">
                add one
              </Link>
              .
            </p>
          ) : (
            <div className="grid gap-2 @lg:grid-cols-2">
              {list.projects.map((project) => {
                const isOn = ids.includes(String(project._id));
                const isBlocked = !isOn && ids.length >= max;
                return (
                  <button key={project._id} type="button" aria-pressed={isOn} disabled={isBlocked} data-pick-template-project={project.title} onClick={() => toggle(project)} className={cn("flex items-center gap-2.5 rounded-lg border bg-surface p-1.5 text-left transition-colors disabled:opacity-50", isOn ? "border-primary ring-2 ring-primary/20" : "border-input hover:border-primary/50")}>
                    {thumbOf(project) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={thumbOf(project)} alt="" className="h-10 w-14 shrink-0 rounded-md object-cover" />
                    ) : (
                      <span className="h-10 w-14 shrink-0 rounded-md bg-primary-soft" />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{project.title}</span>
                      <span className="block text-xs text-muted">{projectKindEn(project.kind)}</span>
                    </span>
                    <span className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded-full border", isOn ? "border-primary bg-primary text-primary-foreground" : "border-input")} aria-hidden="true">
                      {isOn && <Check className="h-3.5 w-3.5" />}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
          <PageNav page={page} pages={list?.pages} onChange={setPage} lang="en" />
        </div>
      )}
    </div>
  );
};

// গ্রাহকের পাতায় সাড়া যেমন দেখায় — নিজের ছবি, নাম, ✓, রেটিং, লেখা, প্রকল্প (গ্রাহক বাংলায় দেখেন)
// picked — template এ বাছা প্রকল্প (Fixed); খালি হলে নমুনা lead এর কাজের ধরন দেখে (Auto)
const ClientPreview = ({ text, picked }) => {
  const [need, setNeed] = useState("new_building");
  const { data: mine } = useGetMyEngineerProfileQuery();
  const { data: projectData } = useGetMyProjectsQuery({ state: "shown", kind: need }, { skip: picked.length > 0 });
  const profile = mine?.data;
  const covers = picked.length
    ? picked.filter(({ cover }) => cover)
    : (projectData?.data?.projects ?? [])
        .filter(({ photos }) => photos[0])
        .slice(0, 3)
        .map((project) => ({ _id: project._id, title: project.title, cover: thumbOf(project) }));
  const note = fillTemplate(text.trim(), { areaName: "Mirpur", need });

  return (
    <section data-template-preview className="flex flex-col gap-3 rounded-xl border border-primary/12 bg-linear-to-b from-primary-soft/70 to-primary-soft/30 p-3 @xl:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-sm font-bold text-primary">
          <Eye className="h-4 w-4" aria-hidden="true" />
          What the client sees
        </p>
        <Select id="previewNeed" aria-label="Preview for" compact value={need} onChange={(e) => setNeed(e.target.value)} options={BUILD_NEEDS.map(({ value, labelEn }) => ({ value, label: `${labelEn} · Mirpur` }))} className="w-full @md:w-60" />
      </div>
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-3 shadow-card">
        <div className="flex items-start gap-3">
          <MistriAvatar photo={profile?.photo?.url} name={profile?.name ?? "You"} size="h-11 w-11 text-base" />
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 font-bold wrap-break-word">
              {profile?.name ?? "Your name"}
              {profile?.isVerified && <BadgeCheck className="h-4 w-4 shrink-0 text-success" aria-label="Verified" />}
            </p>
            <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted">
              <span className="flex items-center gap-0.5">
                <Star className="h-3.5 w-3.5 fill-warning text-warning" aria-hidden="true" />
                {profile?.ratingCount ? `${toBanglaNumber(profile.ratingAvg.toFixed(1))} (${toBanglaNumber(profile.ratingCount)})` : "নতুন"}
              </span>
              <span className="flex items-center gap-0.5">
                <FolderKanban className="h-3.5 w-3.5" aria-hidden="true" />
                {toBanglaNumber(profile?.projectCount ?? 0)}টা প্রকল্প
              </span>
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-semibold text-primary">আগ্রহী</span>
        </div>
        <p data-preview-note className={cn("rounded-xl bg-background px-3 py-2 text-sm wrap-break-word", !note && "text-muted italic")}>{note ? <>&ldquo;{note}&rdquo;</> : "Your note shows here"}</p>
        {covers.length > 0 && (
          <div className="grid grid-cols-3 gap-2">
            {covers.map((project) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={project._id} src={project.cover} alt={project.title} className="aspect-3/2 w-full rounded-lg object-cover" />
            ))}
          </div>
        )}
      </div>
      <p className="text-xs text-muted">{picked.length ? "Sample lead in Mirpur. These projects show every time." : "Sample lead in Mirpur. Projects that match the lead's work are picked for you."}</p>
    </section>
  );
};

// editor — নাম, লেখা ({area}/{need} বোতাম), অক্ষরের দাগ, নম্বর ধরা, আর পাশে preview
// template — বদলানো (থাকলে _id), নইলে নতুন (উদাহরণ থেকে initial)
// template.isLocked — Free plan এ সীমার বাইরে; শুধু দেখা আর মোছা যায়
const TemplateEditor = ({ template, maxProjects = 3, onSaved, onDeleted, onDirty, onCancel }) => {
  const [name, setName] = useState(template?.name ?? "");
  const [text, setText] = useState(template?.text ?? "");
  const [picked, setPicked] = useState(template?.projects ?? []);
  const isLocked = Boolean(template?.isLocked);
  const [isDeleting, setIsDeleting] = useState(false);
  const textareaRef = useRef(null);
  const [createTemplate, { isLoading: isCreating }] = useCreateResponseTemplateMutation();
  const [updateTemplate, { isLoading: isUpdating }] = useUpdateResponseTemplateMutation();
  const [deleteTemplate, { isLoading: isRemoving }] = useDeleteResponseTemplateMutation();
  const isNew = !template?._id;
  const hasLeak = CONTACT_LEAK.test(text) || CONTACT_LEAK.test(name);
  const pickedIds = picked.map(({ _id }) => String(_id)).join();
  const isDirty = name !== (template?.name ?? "") || text !== (template?.text ?? "") || pickedIds !== (template?.projects ?? []).map(({ _id }) => String(_id)).join();
  const canSave = !isLocked && name.trim() && text.trim() && !hasLeak && (isDirty || isNew || template?.missingProjects > 0);

  const change = (setter) => (value) => {
    setter(value);
    onDirty?.(true);
  };

  // cursor যেখানে, সেখানে চিহ্ন বসে
  const insert = (token) => {
    const element = textareaRef.current;
    const start = element?.selectionStart ?? text.length;
    const end = element?.selectionEnd ?? text.length;
    const next = `${text.slice(0, start)}${token}${text.slice(end)}`.slice(0, TEXT_MAX);
    change(setText)(next);
    requestAnimationFrame(() => {
      element?.focus();
      element?.setSelectionRange(start + token.length, start + token.length);
    });
  };

  const save = async () => {
    try {
      const result = isNew ? await createTemplate({ name, text, projects: picked.map(({ _id }) => _id) }).unwrap() : await updateTemplate({ id: template._id, name, text, projects: picked.map(({ _id }) => _id) }).unwrap();
      toast.success("Template saved");
      onDirty?.(false);
      const saved = result.data.templates.find((one) => one.name.toLowerCase() === name.trim().toLowerCase());
      onSaved?.(saved?._id ?? null);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not save the template."));
    }
  };

  const remove = async () => {
    try {
      await deleteTemplate(template._id).unwrap();
      toast.success("Template deleted");
      setIsDeleting(false);
      onDirty?.(false);
      onDeleted?.();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not delete."));
    }
  };

  const ratio = text.length / TEXT_MAX;

  return (
    <div data-template-editor className="@container flex flex-col gap-4">
      <div className="grid gap-4 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-base font-bold">{isNew ? "New template" : "Edit template"}</h3>
            {!isNew && <span className="text-xs text-muted">{usageText(template)}</span>}
          </div>
          {isLocked && (
            <p data-template-locked className="flex items-start gap-2 rounded-lg border border-warning/30 bg-warning-soft/70 px-3 py-2.5 text-sm text-warning-foreground">
              <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Locked on the Free plan. Upgrade to use it again, or delete it to keep another one.{" "}
                <Link href="/engineer/plan" className="font-semibold underline">
                  See plans
                </Link>
              </span>
            </p>
          )}
          {template?.missingProjects > 0 && !isLocked && (
            <p data-template-missing className="flex items-start gap-2 rounded-lg bg-warning-soft/60 px-3 py-2 text-sm text-warning-foreground">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {template.missingProjects === 1 ? "1 project is" : `${template.missingProjects} projects are`} no longer in your portfolio and was removed. Save to update.
            </p>
          )}
          <fieldset disabled={isLocked} className="flex min-w-0 flex-col gap-3 disabled:opacity-60">
            <Input id="templateName" label="Name (only you see this)" maxLength={NAME_MAX} placeholder="e.g. New building" value={name} onChange={(e) => change(setName)(e.target.value)} />
            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-medium">Reply text</span>
                <span className="flex flex-wrap gap-1.5">
                  {TOKENS.map(({ token, label, icon: Icon }) => (
                    <button key={token} type="button" data-insert-token={token} onClick={() => insert(token)} className="inline-flex min-h-8 items-center gap-1 rounded-md border border-accent/60 bg-accent/20 px-2 text-xs font-semibold text-primary transition-colors hover:bg-accent/35">
                      <Plus className="h-3 w-3" aria-hidden="true" />
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      {label}
                    </button>
                  ))}
                </span>
              </div>
              <TokenTextarea value={text} onChange={change(setText)} textareaRef={textareaRef} hasError={hasLeak} />
              {/* কত অক্ষর — শেষের কাছে কমলা */}
              <div className="flex items-center gap-2">
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-chart-track/50" aria-hidden="true">
                  <span className={cn("block h-full rounded-full transition-[width]", ratio > 0.9 ? "bg-warning" : "bg-primary")} style={{ width: `${Math.min(100, ratio * 100)}%` }} />
                </span>
                <span className={cn("text-xs tabular-nums", ratio > 0.9 ? "text-warning-foreground" : "text-muted")}>
                  {text.length}/{TEXT_MAX}
                </span>
              </div>
              {hasLeak ? (
                <p data-template-leak className="flex items-start gap-1.5 text-sm text-danger">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  Remove the phone number or link — you both get each other&apos;s number once the client picks you.
                </p>
              ) : (
                <p className="text-xs text-muted">Green words change for each lead: the client&apos;s area and the work they need.</p>
              )}
            </div>
            <ProjectPicker
              picked={picked}
              max={maxProjects}
              disabled={isLocked}
              onChange={(next) => {
                setPicked(next);
                onDirty?.(true);
              }}
            />
          </fieldset>
        </div>
        <ClientPreview text={text} picked={picked} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
        {!isNew ? (
          <Button variant="ghost" size="sm" data-template-delete onClick={() => setIsDeleting(true)} className="text-danger hover:bg-danger-soft">
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Delete
          </Button>
        ) : (
          <span />
        )}
        <div className="flex gap-2">
          {onCancel && (
            <Button variant="secondary" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button data-template-submit isLoading={isCreating || isUpdating} disabled={!canSave} onClick={save}>
            {isNew ? "Save template" : "Save changes"}
          </Button>
        </div>
      </div>
      {isDeleting && <ConfirmDialog title={`Delete "${template.name}"?`} message="You can't undo this. Responses you already sent stay as they are." isLoading={isRemoving} onConfirm={remove} onClose={() => setIsDeleting(false)} />}
    </div>
  );
};

// ফোনে — editor drawer এ; সেভ বা মুছলে সরে গিয়ে বন্ধ
const DrawerEditor = ({ template, maxProjects }) => {
  const close = useDrawerClose();
  return <TemplateEditor template={template} maxProjects={maxProjects} onSaved={close} onDeleted={close} onCancel={close} />;
};

// তালিকার এক সারি
const TemplateRow = ({ template, isActive, onSelect }) => (
  // তালা — Free plan এ সীমার বাইরে
  <li>
    <button type="button" data-template-item={template.name} aria-current={isActive || undefined} onClick={onSelect} className={cn("flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors", isActive ? "border-primary bg-primary-soft ring-1 ring-primary/30" : "border-border bg-surface hover:border-primary/40")}>
      <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", isActive ? "bg-primary text-primary-foreground" : "bg-primary-soft text-primary")}>
        <MessageSquareText className="h-4.5 w-4.5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5 text-sm font-bold">
          <span className="truncate">{template.name}</span>
          {template.isLocked && <Lock className="h-3.5 w-3.5 shrink-0 text-warning" aria-label="Locked" />}
        </span>
        <span className="block truncate text-xs text-muted">{template.text}</span>
        <span className="mt-1 block text-[11px] font-semibold text-primary/80">
          {template.isLocked ? "Locked — Free plan" : usageText(template)}
          {template.projects.length > 0 && ` · ${template.projects.length} ${template.projects.length === 1 ? "project" : "projects"}`}
        </span>
      </span>
    </button>
  </li>
);

// Settings এর "Response templates" — বাঁয়ে তালিকা, ডানে editor আর গ্রাহক যেমন দেখবেন; ফোনে চাপলে drawer
const TemplateManager = () => {
  const { data, isLoading, error } = useGetResponseTemplatesQuery();
  const rootRef = useRef(null);
  const isWide = useIsWide(rootRef);
  // selected — template এর _id, "new", বা {example}; null হলে প্রথমটা (চওড়া পর্দায়)
  const [selected, setSelected] = useState(null);
  const [isDirty, setIsDirty] = useState(false);
  const [pending, setPending] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const templates = data?.data?.templates ?? [];
  const max = data?.data?.max ?? 2;
  const isPremium = data?.data?.isPremium ?? false;
  const maxProjects = data?.data?.limits?.projects ?? 3;
  const isFull = templates.length >= max;

  // সেভ না করা বদল থাকলে আগে জিজ্ঞেস
  const choose = (next) => {
    if (isWide && isDirty) return setPending(next);
    setIsDirty(false);
    setSelected(next);
    if (!isWide) setIsDrawerOpen(true);
    return undefined;
  };

  const current = selected === "new" ? {} : typeof selected === "object" && selected ? selected : (templates.find(({ _id }) => _id === selected) ?? (isWide ? (templates[0] ?? {}) : null));
  const editorKey = current?._id ?? (selected && typeof selected === "object" ? `example-${selected.name}` : "new");

  return (
    <div ref={rootRef} data-template-manager className="@container flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-primary/12 bg-linear-to-r from-primary-soft via-primary-soft/60 to-surface p-4 @xl:flex-row @xl:items-center @xl:justify-between">
        <div className="min-w-0">
          <h2 className="text-base font-bold">Response templates</h2>
          <p className="text-sm text-muted">Save your usual replies. When you respond to a lead, tap one and the note fills in.</p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="flex flex-col items-end">
            <span data-templates-count className="text-sm font-semibold text-primary tabular-nums">
              {Math.min(templates.length, max)} / {max}
            </span>
            <span className="text-[11px] text-muted">{isPremium ? "Pro features" : `Free plan · Pro gets ${data?.data?.premiumMax ?? 10}`}</span>
          </span>
          <Button size="sm" data-template-add disabled={isFull || isLoading} onClick={() => choose("new")}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            New template
          </Button>
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="h-72 w-full" />
      ) : error ? (
        <p className="text-sm text-danger">{getErrorMessage(error, "Could not load templates.")}</p>
      ) : (
        <div className={cn("grid gap-4", isWide ? "grid-cols-[280px_minmax(0,1fr)] items-start" : "grid-cols-1")}>
          <div className="flex flex-col gap-2">
            {templates.length > 0 ? (
              <ul data-template-list className="flex flex-col gap-2">
                {templates.map((template) => (
                  <TemplateRow key={template._id} template={template} isActive={isWide && current?._id === template._id} onSelect={() => choose(template._id)} />
                ))}
              </ul>
            ) : (
              // একটাও নেই — উদাহরণ থেকে শুরু
              <div data-templates-empty className="flex flex-col gap-2">
                <p className="px-1 text-sm font-semibold text-muted">No templates yet — start from an example:</p>
                {EXAMPLES.map((example) => (
                  <button key={example.name} type="button" data-template-example={example.name} onClick={() => choose({ name: example.name, text: example.text })} className="flex flex-col gap-1 rounded-xl border border-dashed border-primary/40 bg-surface/80 p-3 text-left transition-colors hover:border-primary">
                    <span className="flex items-center gap-1.5 text-sm font-bold text-primary">
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                      {example.name}
                    </span>
                    <span className="line-clamp-2 text-xs text-muted">{example.text}</span>
                  </button>
                ))}
              </div>
            )}
            {isFull &&
              (isPremium ? (
                <p className="px-1 text-xs text-muted">You have {max} templates — delete one to add a new one.</p>
              ) : (
                <p data-templates-upgrade className="px-1 text-xs text-muted">
                  Free plan has {max} templates.{" "}
                  <Link href="/engineer/plan" className="font-semibold text-primary hover:underline">
                    Upgrade for {data?.data?.premiumMax ?? 10}
                  </Link>
                </p>
              ))}
          </div>

          {isWide && current && (
            <div className="rounded-2xl border border-border bg-surface p-4 shadow-card @xl:p-5">
              <TemplateEditor key={editorKey} template={current} maxProjects={maxProjects} onDirty={setIsDirty} onSaved={(id) => setSelected(id)} onDeleted={() => setSelected(null)} />
            </div>
          )}
        </div>
      )}

      {!isWide && isDrawerOpen && current && (
        <Drawer title={current._id ? current.name : "New template"} subtitle="Response template" onClose={() => setIsDrawerOpen(false)}>
          <DrawerEditor key={editorKey} template={current} maxProjects={maxProjects} />
        </Drawer>
      )}
      {pending !== null && (
        <ConfirmDialog
          title="Discard changes?"
          message="You have changes that are not saved."
          confirmLabel="Discard"
          onConfirm={() => {
            setIsDirty(false);
            setSelected(pending);
            setPending(null);
          }}
          onClose={() => setPending(null)}
        />
      )}
    </div>
  );
};

export default TemplateManager;
