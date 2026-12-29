"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpFromLine, Building2, CalendarClock, CheckCircle2, Clock3, Hammer, Handshake, Images, MapPin, PencilRuler, Sofa, Sparkles, Wallet } from "lucide-react";
import { BUDGETS, BUILD_NEEDS, MAX_RESPONSES, START_WHEN, labelOfEn } from "@/lib/buildOptions";
import { cn } from "@/lib/cn";
import { engineerTypeName, ENGINEER_TYPES } from "@/lib/engineerOptions";
import { formatTimeAgo } from "@/lib/formatTimeAgo";

// ============================================================
// Lead এর অংশ — কাজের ধরনের রঙিন icon, কতদিন বাকি, কতজন সাড়া দিয়েছেন, কার্ড, নমুনা lead
// ইঞ্জিনিয়ারের portal English এ
// ============================================================
const DAY_MS = 24 * 60 * 60 * 1000;
export const CLOSING_SOON_DAYS = 3;

// কাজের ধরন → icon আর রং; এক নজরে চেনা যায়
const NEED_STYLE = {
  new_building: { icon: Building2, tone: "bg-primary-soft text-primary" },
  extension: { icon: ArrowUpFromLine, tone: "bg-info-soft text-info" },
  renovation: { icon: Hammer, tone: "bg-warning-soft text-warning-foreground" },
  design: { icon: PencilRuler, tone: "bg-violet/12 text-violet" },
  interior: { icon: Sofa, tone: "bg-danger-soft text-danger-foreground" },
  joint_venture: { icon: Handshake, tone: "bg-success-soft text-success-foreground" },
};

export const needNameEn = (need) => labelOfEn(BUILD_NEEDS, need) || "Project";
const typeNameEn = (key) => ENGINEER_TYPES.find((type) => type.key === key)?.nameEn ?? engineerTypeName(key);
const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

export const daysLeftOf = (closesAt, now) => Math.max(0, Math.ceil((new Date(closesAt).getTime() - now) / DAY_MS));

export const NeedIcon = ({ need, size = "md" }) => {
  const style = NEED_STYLE[need] ?? NEED_STYLE.new_building;
  const Icon = style.icon;
  return (
    <span className={cn("flex shrink-0 items-center justify-center rounded-xl", style.tone, size === "lg" ? "h-14 w-14" : size === "sm" ? "h-10 w-10" : "h-12 w-12")}>
      <Icon className={size === "lg" ? "h-7 w-7" : size === "sm" ? "h-5 w-5" : "h-6 w-6"} aria-hidden="true" />
    </span>
  );
};

// কত দিন বাকি — ৩ দিন বা কম হলে কমলা
export const DaysLeft = ({ closesAt, now, className }) => {
  const days = daysLeftOf(closesAt, now);
  const isSoon = days <= CLOSING_SOON_DAYS;
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-semibold", isSoon ? "text-warning-foreground" : "text-muted", className)}>
      <Clock3 className={cn("h-3.5 w-3.5", isSoon && "text-warning")} aria-hidden="true" />
      {days === 0 ? "Closes today" : `${plural(days, "day")} left`}
    </span>
  );
};

// কতজন সাড়া দিয়েছেন — ছোট দাগ; কম হলে "Few responses yet"
export const SlotsBar = ({ count, className }) => (
  <span className={cn("flex min-w-0 items-center gap-2", className)}>
    <span className="h-1.5 w-20 shrink-0 overflow-hidden rounded-full bg-chart-track/60" aria-hidden="true">
      <span className="block h-full rounded-full bg-primary" style={{ width: `${(count / MAX_RESPONSES) * 100}%` }} />
    </span>
    <span className="truncate text-xs text-muted tabular-nums">
      {count}/{MAX_RESPONSES} responded{count < 3 ? " · Few responses yet" : ""}
    </span>
  </span>
);

// নিজের সাড়ার অবস্থা — গ্রাহক যোগাযোগ করলে সবুজ
export const ResponseChip = ({ status, isContacted }) => {
  if (status === "hired") return <span className="rounded-md bg-success px-2 py-1 text-xs font-bold text-white">Hired</span>;
  if (status === "active" && isContacted) return <span className="rounded-md bg-success-soft px-2 py-1 text-xs font-bold text-success-foreground">Contacted</span>;
  if (status === "active") return <span className="rounded-md bg-primary-soft px-2 py-1 text-xs font-bold text-primary">Pending</span>;
  return null;
};

// কার্ডের ছোট তথ্য — কাজের ধরন মিলেছে, বাজেট, কবে শুরু
const Chip = ({ icon: Icon, children, tone = "bg-background text-foreground" }) => (
  <span className={cn("inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium", tone)}>
    {Icon && <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
    {children}
  </span>
);

// একটা lead — রঙিন icon, কী আর কোথায়, ছোট তথ্য, বিবরণ, ছবি; নিচে বাকি দিন, সাড়া, View আর Respond
// sample — নমুনা (কোনো lead না থাকলে বোঝানোর জন্য), বোতাম কাজ করে না
export const LeadCard = ({ lead, now, onRespond, sample = false }) => {
  const canRespond = !lead.myResponse || lead.myResponse === "withdrawn";
  const href = `/engineer/posts/${lead.code}`;
  return (
    <article data-lead-card={lead.code} className={cn("relative overflow-hidden rounded-2xl border bg-surface shadow-card transition-shadow hover:shadow-lg", sample ? "border-dashed border-primary/40" : "border-border", lead.isNew && !sample && "ring-1 ring-danger/25")}>
      <div className="flex gap-3 p-4 @xl:gap-4 @xl:p-5">
        <NeedIcon need={lead.need} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3 className="text-base font-bold">{needNameEn(lead.need)}</h3>
            {lead.isNew && !sample && <span className="rounded-md bg-danger px-1.5 py-0.5 text-[11px] font-bold text-white">NEW</span>}
            {lead.isDirect && !sample && <span data-lead-direct-tag className="rounded-md bg-primary px-1.5 py-0.5 text-[11px] font-bold text-primary-foreground">Only for you</span>}
            {sample && <span className="rounded-md bg-sidebar px-1.5 py-0.5 text-[11px] font-bold tracking-wide text-sidebar-accent">EXAMPLE</span>}
            <span className="ml-auto hidden text-xs text-muted @xl:inline">{sample ? "Posted 2h ago" : `Posted ${formatTimeAgo(lead.createdAt)}`}</span>
          </div>
          <p className="mt-1 flex items-start gap-1 text-sm text-muted">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="min-w-0">
              {lead.areaName}, {lead.district}
              {lead.landKatha ? ` · ${lead.landKatha} katha` : ""}
              {lead.floors ? ` · ${plural(lead.floors, "floor")}` : ""}
            </span>
          </p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {(lead.matches ?? []).map((type) => (
              <Chip key={type} icon={CheckCircle2} tone="bg-primary-soft text-primary">
                {typeNameEn(type)}
              </Chip>
            ))}
            {lead.budget && <Chip icon={Wallet}>{labelOfEn(BUDGETS, lead.budget)}</Chip>}
            {lead.startWhen && <Chip icon={CalendarClock}>{labelOfEn(START_WHEN, lead.startWhen)}</Chip>}
          </div>
          {lead.description && <p className="mt-2.5 line-clamp-2 text-sm wrap-break-word text-foreground/85">“{lead.description}”</p>}
          {(lead.thumbs?.length ?? 0) > 0 && (
            <div className="mt-3 grid max-w-xs grid-cols-4 gap-1.5">
              {lead.thumbs.map((url, index) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={`${index}-${url}`} src={url.replace("/upload/", "/upload/c_fill,w_160,h_120,g_auto,q_auto,f_auto/")} alt="" loading="lazy" className="aspect-4/3 w-full rounded-lg object-cover" />
              ))}
              {lead.photoCount > lead.thumbs.length && (
                <span className="flex aspect-4/3 w-full items-center justify-center gap-1 rounded-lg bg-background text-xs font-semibold text-muted">
                  <Images className="h-3.5 w-3.5" aria-hidden="true" />+{lead.photoCount - lead.thumbs.length}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="flex flex-col gap-3 border-t border-border bg-linear-to-r from-primary-soft/50 to-surface px-4 py-3 @xl:flex-row @xl:items-center @xl:px-5">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-1.5">
          <DaysLeft closesAt={lead.closesAt} now={now} />
          <SlotsBar count={lead.responseCount} />
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {sample ? (
            <span className="text-xs text-muted">Real leads will have View and Respond here</span>
          ) : (
            <>
              <Link href={href} data-lead-view={lead.code} className="inline-flex min-h-10 flex-1 items-center justify-center rounded-lg border border-primary/15 bg-primary-soft/70 px-4 text-sm font-semibold text-primary transition-colors hover:bg-primary-soft @xl:flex-none">
                View
              </Link>
              {canRespond ? (
                <button type="button" onClick={() => onRespond(lead)} data-lead-respond={lead.code} className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-input transition-colors hover:bg-primary-hover @xl:flex-none">
                  Respond
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <ResponseChip status={lead.myResponse} isContacted={lead.isContacted} />
              )}
            </>
          )}
        </div>
      </div>
    </article>
  );
};

// কোনো lead না থাকলে — দেখতে কেমন তার নমুনা; বাস্তব কোনো গ্রাহক নয়
export const sampleLead = (now) => ({
  code: "sample",
  need: "new_building",
  areaName: "Mirpur 10",
  district: "Dhaka",
  landKatha: 5,
  floors: 6,
  budget: "crore5",
  startWhen: "soon",
  matches: ["contractor"],
  description: "We want to build a 6-storey home with a lift. RAJUK approval is done. Looking for a contractor who can show similar finished work.",
  responseCount: 2,
  closesAt: new Date(now + 12 * DAY_MS).toISOString(),
  createdAt: new Date(now - 2 * 60 * 60 * 1000).toISOString(),
  isNew: false,
  thumbs: [],
  photoCount: 0,
  myResponse: null,
});

// নমুনার পাশে — lead কীভাবে আসে
export const SAMPLE_STEPS = [
  { icon: Sparkles, text: "A client posts a project that matches your work types and districts." },
  { icon: Clock3, text: "You get notified instantly. Each lead takes the first 15 responses and stays open for up to 30 days." },
  { icon: ArrowRight, text: "Respond with a short note and 1–3 similar projects. If the client picks you, you both get each other's number." },
];

// তালিকার ছোট সারি — icon, কাজ, এলাকা, বাজেট, বাকি দিন; বাছা থাকলে বাঁয়ে সবুজ দাগ
// href দিলে link (ফোন — আলাদা পাতা), নইলে বোতাম (বড় পর্দা — ডানের প্যানেলে খোলে)
export const LeadRow = ({ lead, now, isActive = false, href, onSelect }) => {
  const days = daysLeftOf(lead.closesAt, now);
  const content = (
    <>
      <span className={cn("absolute inset-y-2 left-0 w-1 rounded-r-full transition-colors", isActive ? "bg-primary" : "bg-transparent")} aria-hidden="true" />
      <NeedIcon need={lead.need} size="sm" />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span className={cn("truncate text-sm", lead.isNew ? "font-bold" : "font-semibold")}>{needNameEn(lead.need)}</span>
          {lead.isNew && <span className="h-2 w-2 shrink-0 rounded-full bg-danger" aria-label="New" />}
          {lead.isDirect && <span data-lead-direct-tag className="shrink-0 rounded bg-primary px-1.5 py-px text-[10px] font-bold text-primary-foreground">Only for you</span>}
        </span>
        <span className="block truncate text-xs text-muted">
          {lead.areaName}, {lead.district}
          {lead.floors ? ` · ${plural(lead.floors, "floor")}` : ""}
        </span>
        <span className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs">
          {lead.budget && <span className="font-semibold text-foreground">{labelOfEn(BUDGETS, lead.budget)}</span>}
          <span className={cn("inline-flex items-center gap-1", days <= CLOSING_SOON_DAYS ? "font-semibold text-warning-foreground" : "text-muted")}>
            <Clock3 className="h-3 w-3" aria-hidden="true" />
            {days === 0 ? "Today" : `${days}d left`}
          </span>
          <span className="text-muted tabular-nums">
            {lead.responseCount}/{MAX_RESPONSES}
          </span>
        </span>
      </span>
      <span className="flex shrink-0 flex-col items-end gap-1.5">
        <span className="text-[11px] whitespace-nowrap text-muted">{formatTimeAgo(lead.createdAt)}</span>
        <ResponseChip status={lead.myResponse} isContacted={lead.isContacted} />
      </span>
    </>
  );
  const className = cn("relative flex w-full items-start gap-3 px-4 py-3 text-left transition-colors", isActive ? "bg-primary-soft/70" : "hover:bg-primary-soft/35");
  return (
    <li>
      {href ? (
        <Link href={href} data-lead-row={lead.code} className={className}>
          {content}
        </Link>
      ) : (
        <button type="button" data-lead-row={lead.code} aria-current={isActive || undefined} onClick={() => onSelect(lead)} className={className}>
          {content}
        </button>
      )}
    </li>
  );
};
