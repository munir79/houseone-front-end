"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Camera, CheckCircle2, Clock3, Copy, ExternalLink, Eye, EyeOff, Phone, MessageSquareQuote, MoreHorizontal, Pencil, Play, Plus, Star, StarOff, Trash2, X } from "lucide-react";
import Modal from "@/components/ui/Modal";
import { cn } from "@/lib/cn";
import { MAX_FEATURED, PLAN_NAMES_EN, projectKindEn } from "@/lib/engineerOptions";

// ============================================================
// Portfolio এর অংশ — plan এর bar, Featured সারি, কার্ড (grid), সারি (list), ⋯ menu
// ইঞ্জিনিয়ারের portal English এ
// ============================================================

export const coverOf = (url, size = "w_640,h_480") => (url ? url.replace("/upload/", `/upload/c_fill,${size},g_auto,q_auto,f_auto/`) : "");
const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

// গ্রাহকের ভরসার জন্য যা বাকি — সবচেয়ে দরকারি ২টা
export const missingOf = (project) =>
  [project.photos.length < 3 && "Add photos", !project.video?.provider && "Add video", (project.cost?.amount ?? null) === null && "Add cost"].filter(Boolean).slice(0, 2);

// গ্রাহকের মতামত — এসেছে, অপেক্ষায়, নাকি কিছু নেই; now — পাতা খোলার সময়
const FeedbackLine = ({ project, className, now }) => {
  if (project.feedback?.at) {
    return (
      <p className={cn("flex min-w-0 items-center gap-1.5 text-xs font-semibold text-success-foreground", className)}>
        <span className="flex shrink-0" aria-label={`${project.feedback.stars} stars`}>
          {[1, 2, 3, 4, 5].map((star) => (
            <Star key={star} className={cn("h-3.5 w-3.5", star <= project.feedback.stars ? "fill-warning text-warning" : "text-border")} aria-hidden="true" />
          ))}
        </span>
        <span className="truncate">Verified · {project.feedback.name}</span>
      </p>
    );
  }
  if (project.feedbackRequest?.status === "pending") {
    const request = project.feedbackRequest;
    const days = Math.max(0, Math.floor((now - new Date(request.createdAt).getTime()) / 86400000));
    const isExpired = request.state === "expired";
    return (
      <p data-feedback-chip={request.state} className={cn("flex min-w-0 items-center gap-1.5 text-xs", isExpired ? "text-warning-foreground" : "text-muted", className)}>
        <Clock3 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate">{isExpired ? `Link expired — ask ${request.clientName} again` : `${request.state === "opened" ? "Opened by" : "Asked"} ${request.clientName} · ${days === 0 ? "today" : `${plural(days, "day")} ago`}`}</span>
      </p>
    );
  }
  return null;
};

// শেষ ৩০ দিনে — কতবার দেখা, কতজন নম্বর নিলেন
const StatsLine = ({ project, className }) =>
  project.stats30 ? (
    <p data-project-stats={project.title} title="Last 30 days" className={cn("flex items-center gap-3 text-xs text-muted tabular-nums", className)}>
      <span className="flex items-center gap-1">
        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
        {project.stats30.views} {project.stats30.views === 1 ? "view" : "views"}
      </span>
      <span className="flex items-center gap-1">
        <Phone className="h-3.5 w-3.5" aria-hidden="true" />
        {project.stats30.reveals}
      </span>
      <span className="text-[11px]">· 30 days</span>
    </p>
  ) : null;

// ⋯ — বড় পর্দায় ছোট menu, ফোনে নিচ থেকে ওঠা sheet (আঙুলে চাপা সহজ)
// items — [{ key, label, icon, onClick, href (নতুন tab), to (এই tab এ), isDanger }]
export const ProjectMenu = ({ title, items }) => {
  const [mode, setMode] = useState(null);
  const [isUp, setIsUp] = useState(true);
  const ref = useRef(null);

  useEffect(() => {
    if (mode !== "menu") return undefined;
    const close = (event) => !ref.current?.contains(event.target) && setMode(null);
    const escape = (event) => event.key === "Escape" && setMode(null);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", escape);
    };
  }, [mode]);

  // উপরে জায়গা না থাকলে নিচে খোলে
  const open = () => {
    setIsUp((ref.current?.getBoundingClientRect().top ?? 0) > 320);
    setMode(window.matchMedia("(min-width: 768px)").matches ? "menu" : "sheet");
  };
  const run = (item) => {
    setMode(null);
    item.onClick?.();
  };
  const itemClass = (item) => cn("flex min-h-11 w-full items-center gap-2.5 rounded-lg px-3 text-left text-sm font-semibold", item.isDanger ? "text-danger hover:bg-danger-soft" : "hover:bg-primary-soft");
  const list = items.map((item) => {
    const Icon = item.icon;
    const inner = (
      <>
        <Icon className={cn("h-4 w-4 shrink-0", item.isDanger ? "text-danger" : "text-muted")} aria-hidden="true" />
        {item.label}
      </>
    );
    return (
      <li key={item.key} role="none">
        {item.to ? (
          <Link role="menuitem" href={item.to} onClick={() => setMode(null)} className={itemClass(item)}>
            {inner}
          </Link>
        ) : item.href ? (
          <a role="menuitem" href={item.href} target="_blank" rel="noreferrer" onClick={() => setMode(null)} className={itemClass(item)}>
            {inner}
          </a>
        ) : (
          <button type="button" role="menuitem" onClick={() => run(item)} className={itemClass(item)}>
            {inner}
          </button>
        )}
      </li>
    );
  });

  return (
    <div ref={ref} className="relative">
      <button type="button" aria-label={`More actions for ${title}`} aria-haspopup="menu" aria-expanded={Boolean(mode)} data-project-menu={title} onClick={() => (mode ? setMode(null) : open())} className="flex h-10 w-10 items-center justify-center rounded-lg border border-primary/15 bg-primary-soft/70 text-primary transition-colors hover:border-primary/30 hover:bg-primary-soft">
        <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
      </button>
      {mode === "menu" && (
        <ul role="menu" className={cn("absolute right-0 z-30 w-56 rounded-xl border border-border bg-surface p-1.5 shadow-lg", isUp ? "bottom-full mb-2" : "top-full mt-2")}>
          {list}
        </ul>
      )}
      {mode === "sheet" && (
        <Modal title={title} onClose={() => setMode(null)}>
          <ul role="menu" className="flex flex-col gap-0.5 pb-2">
            {list}
          </ul>
        </Modal>
      )}
    </div>
  );
};

// ⋯ এর কাজগুলো — প্রতিটা প্রকল্পে একই
export const projectActions = ({ project, isFeatured, publicUrl, onFeature, onAsk, onCopy, onDelete }) =>
  [
    !project.isOverLimit && { key: "feature", label: isFeatured ? "Remove from featured" : "Feature on profile", icon: isFeatured ? StarOff : Star, onClick: onFeature },
    !project.feedback?.at && { key: "ask", label: project.feedbackRequest?.status === "pending" ? "Ask for feedback again" : "Ask for feedback", icon: MessageSquareQuote, onClick: onAsk },
    publicUrl && { key: "view", label: "View public page", icon: ExternalLink, href: publicUrl },
    publicUrl && { key: "copy", label: "Copy link", icon: Copy, onClick: onCopy },
    { key: "delete", label: "Delete", icon: Trash2, onClick: onDelete, isDanger: true },
  ].filter(Boolean);

// ছোট chip — কত প্রকল্প, ছোট গোল দাগ; চাপলে plan এর বিস্তারিত; ভরে গেলে কমলা
export const PlanChip = ({ list, featuredCount }) => {
  const shown = list.shownCount ?? 0;
  const isUnlimited = list.limit === null;
  const isFull = !isUnlimited && shown >= list.limit;
  const percent = isUnlimited ? 100 : Math.min(100, (shown / Math.max(1, list.limit)) * 100);
  const radius = 8;
  const length = 2 * Math.PI * radius;
  return (
    <span data-plan-bar title={`${PLAN_NAMES_EN[list.plan]} plan${list.plan === "plus" ? " · Free launch gift" : ""} · Featured ${featuredCount}/${MAX_FEATURED}`} className={cn("inline-flex min-h-11 items-center gap-2 rounded-lg border px-3 text-sm", isFull ? "border-warning/40 bg-warning-soft/70" : "border-primary/15 bg-primary-soft/70")}>
      <svg viewBox="0 0 20 20" className="h-5 w-5 -rotate-90" aria-hidden="true">
        <circle cx="10" cy="10" r={radius} fill="none" strokeWidth="3" className="stroke-surface" />
        <circle cx="10" cy="10" r={radius} fill="none" strokeWidth="3" strokeLinecap="round" strokeDasharray={length} strokeDashoffset={length * (1 - percent / 100)} className={isFull ? "stroke-warning" : "stroke-primary"} />
      </svg>
      <span className="font-semibold whitespace-nowrap tabular-nums">{isUnlimited ? plural(shown, "project") : `${shown} / ${list.limit}`}</span>
      <span className="hidden text-muted @lg:inline">{isFull ? "Plan full" : `${PLAN_NAMES_EN[list.plan]} plan`}</span>
    </span>
  );
};

// উপরের Featured সারি — প্রোফাইলে সবার আগে দেখায়; খালি জায়গায় চাপলে বাছা
export const FeaturedStrip = ({ projects, onPick, onRemove }) => (
  <section data-featured-strip className="flex flex-col gap-3 rounded-2xl border border-warning/30 bg-linear-to-br from-warning-soft/70 via-surface to-surface p-3 @md:p-4">
    <div>
      <h2 className="flex items-center gap-2 text-base font-bold">
        <Star className="h-4.5 w-4.5 fill-warning text-warning" aria-hidden="true" />
        Featured
      </h2>
      <p className="text-sm text-muted">Shown first on your public profile. Pick your best {MAX_FEATURED}.</p>
    </div>
    <ol className="grid grid-cols-3 gap-2 @md:gap-3">
      {Array.from({ length: MAX_FEATURED }, (_, index) => {
        const project = projects[index];
        if (!project) {
          return (
            <li key={`empty-${index}`}>
              <button type="button" onClick={onPick} data-featured-pick className="flex aspect-4/3 h-full w-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-warning/50 bg-surface/70 px-1 text-center text-xs font-semibold text-warning-foreground transition-colors hover:border-warning hover:bg-surface @md:text-sm">
                <Plus className="h-5 w-5" aria-hidden="true" />
                <span>
                  Pick<span className="hidden @md:inline"> a project</span>
                </span>
              </button>
            </li>
          );
        }
        return (
          <li key={project._id} data-featured-item={project.title} className="relative overflow-hidden rounded-xl border border-border bg-surface shadow-card">
            {project.cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={coverOf(project.cover, "w_480,h_270")} alt="" loading="lazy" className={cn("aspect-video w-full object-cover", project.isOverLimit && "opacity-50")} />
            ) : (
              <span className="block aspect-video bg-primary-soft" />
            )}
            <span className="absolute top-1.5 left-1.5 rounded-md bg-warning px-1.5 py-0.5 text-[11px] font-bold text-white @md:top-2 @md:left-2">#{index + 1}</span>
            <button type="button" onClick={() => onRemove(project._id)} aria-label={`Remove ${project.title} from featured`} className="absolute top-1 right-1 flex h-8 w-8 items-center justify-center rounded-lg bg-foreground/70 text-background transition-colors hover:bg-foreground @md:top-2 @md:right-2">
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <p className="truncate px-2 py-1.5 text-xs font-semibold @md:px-3 @md:py-2 @md:text-sm">{project.title}</p>
          </li>
        );
      })}
    </ol>
  </section>
);

// grid এর কার্ড — বড় ছবি, তার উপর চিহ্ন; নিচে নাম, ধরন, মতামত; Edit আর ⋯
// onEdit — পাশ থেকে drawer খোলে
export const ProjectTile = ({ project, isFeatured, actions, now, onEdit }) => {
  const missing = missingOf(project);
  return (
    <article data-my-project={project.title} className={cn("group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-card transition-shadow hover:shadow-lg", project.isOverLimit && "opacity-70")}>
      <button type="button" onClick={onEdit} className="relative block aspect-4/3 w-full overflow-hidden bg-primary-soft" tabIndex={-1} aria-hidden="true">
        {project.photos[0] && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={coverOf(project.photos[0].url)} alt="" loading="lazy" className={cn("h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]", project.isOverLimit && "grayscale")} />
        )}
        <span className="absolute inset-0 bg-linear-to-t from-foreground/70 via-transparent to-foreground/20" />
        <span className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          {isFeatured && (
            <span className="flex items-center gap-1 rounded-md bg-warning px-1.5 py-0.5 text-[11px] font-bold text-white">
              <Star className="h-3 w-3 fill-white" aria-hidden="true" />
              Featured
            </span>
          )}
          {project.isOverLimit && (
            <span className="flex items-center gap-1 rounded-md bg-foreground/85 px-1.5 py-0.5 text-[11px] font-bold text-background">
              <EyeOff className="h-3 w-3" aria-hidden="true" />
              Hidden — over plan limit
            </span>
          )}
        </span>
        {project.video?.provider && (
          <span className="absolute top-2.5 right-2.5 flex items-center gap-1 rounded-md bg-foreground/70 px-1.5 py-0.5 text-[11px] font-bold text-background">
            <Play className="h-3 w-3 fill-background" aria-hidden="true" />
            Video
          </span>
        )}
        <span className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between text-[11px] font-semibold text-white">
          <span className="flex items-center gap-1 rounded-md bg-white/20 px-1.5 py-0.5 backdrop-blur-sm">
            {project.status === "ongoing" ? <Clock3 className="h-3 w-3" aria-hidden="true" /> : <CheckCircle2 className="h-3 w-3" aria-hidden="true" />}
            {project.status === "ongoing" ? "Ongoing" : "Completed"}
          </span>
          <span className="flex items-center gap-1 rounded-md bg-white/20 px-1.5 py-0.5 backdrop-blur-sm">
            <Camera className="h-3 w-3" aria-hidden="true" />
            {project.photos.length}
          </span>
        </span>
      </button>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <button type="button" onClick={onEdit} data-project-edit={project.title} className="line-clamp-2 text-left font-bold wrap-break-word hover:text-primary">
          {project.title}
        </button>
        <p className="text-xs text-muted">
          {projectKindEn(project.kind)} · {project.areaName}, {project.district} · {project.year}
        </p>
        <FeedbackLine project={project} now={now} />
        <StatsLine project={project} />
        {missing.length > 0 && (
          <p data-project-missing className="flex flex-wrap gap-1.5">
            {missing.map((label) => (
              <span key={label} className="rounded-md border border-dashed border-border px-1.5 py-0.5 text-[11px] font-medium text-muted">
                + {label}
              </span>
            ))}
          </p>
        )}
        <div className="mt-auto flex items-center gap-2 pt-1">
          <button type="button" onClick={onEdit} className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg text-sm font-semibold border border-primary/15 bg-primary-soft/70 text-primary transition-colors hover:border-primary/30 hover:bg-primary-soft">
            <Pencil className="h-4 w-4" aria-hidden="true" />
            Edit
          </button>
          <ProjectMenu title={project.title} items={actions} />
        </div>
      </div>
    </article>
  );
};

// list এর সারি — ছোট ছবি, নাম, ধরন, মতামত; অনেক প্রকল্প এক নজরে
export const ProjectRow = ({ project, isFeatured, actions, now, onEdit }) => (
  <li data-my-project={project.title} className={cn("flex items-center gap-3 px-3 py-3 @lg:px-4", project.isOverLimit && "opacity-70")}>
    <button type="button" onClick={onEdit} className="relative shrink-0" tabIndex={-1} aria-hidden="true">
      {project.photos[0] ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={coverOf(project.photos[0].url, "w_160,h_120")} alt="" loading="lazy" className="h-14 w-18 rounded-lg object-cover" />
      ) : (
        <span className="block h-14 w-18 rounded-lg bg-primary-soft" />
      )}
      {isFeatured && (
        <span className="absolute -top-1.5 -left-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-warning ring-2 ring-surface">
          <Star className="h-3 w-3 fill-white text-white" aria-hidden="true" />
        </span>
      )}
    </button>
    <div className="min-w-0 flex-1">
      <button type="button" onClick={onEdit} data-project-edit={project.title} className="block w-full truncate text-left font-semibold hover:text-primary">
        {project.title}
      </button>
      <p className="truncate text-xs text-muted">
        {projectKindEn(project.kind)} · {project.areaName}, {project.district} · {project.year}
        {project.isOverLimit ? " · Hidden" : ""}
      </p>
      <FeedbackLine project={project} now={now} className="mt-0.5 @3xl:hidden" />
      <StatsLine project={project} className="mt-0.5" />
    </div>
    <FeedbackLine project={project} now={now} className="hidden w-52 shrink-0 @3xl:flex" />
    <button type="button" onClick={onEdit} aria-label={`Edit ${project.title}`} className="hidden h-10 shrink-0 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold border border-primary/15 bg-primary-soft/70 text-primary transition-colors hover:border-primary/30 hover:bg-primary-soft @md:flex">
      <Pencil className="h-4 w-4" aria-hidden="true" />
      Edit
    </button>
    <ProjectMenu title={project.title} items={[{ key: "edit", label: "Edit", icon: Pencil, onClick: onEdit }, ...actions]} />
  </li>
);
