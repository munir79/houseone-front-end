"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Clock3, Images, Inbox, MapPin, MousePointerClick, Settings2 } from "lucide-react";
import MistriJobDetail from "@/components/job/MistriJobDetail";
import Select from "@/components/ui/Select";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { MAX_RESPONSES, RESPONSE_STATUS, whenText } from "@/lib/jobOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useGetNearbyJobsQuery } from "@/redux/features/job/jobApi";

const HOUR_MS = 60 * 60 * 1000;
// ট্যাব — সব, সাড়া দেইনি, সাড়া দিয়েছি
const TABS = [
  { value: "all", label: "সব" },
  { value: "open", label: "সাড়া দেইনি" },
  { value: "mine", label: "সাড়া দিয়েছি" },
];
const SORTS = [
  { value: "urgent", label: "জরুরি আগে" },
  { value: "near", label: "কাছের আগে" },
  { value: "new", label: "নতুন আগে" },
];
// এর চেয়ে চওড়া হলে পাশাপাশি তালিকা আর বিবরণ (sidebar বাদ দিয়ে এই অংশের নিজের চওড়া)
const SPLIT_MIN_WIDTH = 880;
const WHEN_ORDER = { today: 0, tomorrow: 1, date: 2, week: 3 };
const hasResponded = (job) => Boolean(job.myResponse) && job.myResponse !== "withdrawn";

// এই অংশ কতটা চওড়া — পর্দা নয়, কারণ পাশের menu জায়গা নেয়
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

// সাড়া বন্ধ হতে কত বাকি — ৬ ঘণ্টার কম হলে কমলা
const closesText = (closesAt, now) => {
  if (!closesAt) return null;
  const left = new Date(closesAt).getTime() - now;
  if (left <= HOUR_MS) return { text: "১ ঘণ্টার কম বাকি", isSoon: true };
  if (left < 24 * HOUR_MS) return { text: `আর ${toBanglaNumber(Math.floor(left / HOUR_MS))} ঘণ্টা`, isSoon: left < 6 * HOUR_MS };
  return { text: `আর ${toBanglaNumber(Math.floor(left / (24 * HOUR_MS)))} দিন`, isSoon: false };
};

const Stat = ({ label, value, isAlert }) => (
  <span className="flex min-w-0 flex-col rounded-xl border border-sidebar-foreground/15 bg-sidebar-foreground/8 px-3 py-2">
    <span className="text-xs font-semibold text-sidebar-foreground/70">{label}</span>
    <span className="flex items-center gap-1.5 text-xl font-bold text-sidebar-foreground tabular-nums">
      {toBanglaNumber(value)}
      {isAlert && value > 0 && <span className="h-2 w-2 rounded-full bg-danger" aria-hidden="true" />}
    </span>
  </span>
);

// তালিকার একটা সারি — কী কাজ, কোথায়, কবে, কত দূরে, বর্ণনার শুরু, কয়জন সাড়া দিয়েছেন, কত সময় বাকি
const JobRow = ({ job, now, isActive = false, href, onSelect }) => {
  const closes = closesText(job.closesAt, now);
  const status = job.myResponse ? RESPONSE_STATUS[job.myResponse] : null;
  const content = (
    <>
      <span className={cn("absolute inset-y-2 left-0 w-1 rounded-r-full transition-colors", isActive ? "bg-primary" : "bg-transparent")} aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span className={cn("truncate text-sm", job.isNew ? "font-bold" : "font-semibold")}>{job.workTypeName}</span>
          {job.isNew && <span className="rounded bg-danger px-1 py-px text-[10px] font-bold text-white">নতুন</span>}
          {job.isDirect && <span data-job-direct-tag className="shrink-0 rounded bg-primary px-1.5 py-px text-[10px] font-bold text-primary-foreground">শুধু আপনাকে</span>}
        </span>
        <span className="mt-0.5 flex items-center gap-1 text-xs text-muted">
          <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {job.areaName} · {toBanglaNumber((job.distance / 1000).toFixed(1))} কিমি দূরে
          </span>
        </span>
        <span className="mt-1 line-clamp-1 text-xs text-foreground/80">{job.description}</span>
        <span className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px]">
          <span className={cn("rounded px-1.5 py-0.5 font-semibold", job.when === "today" ? "bg-danger-soft text-danger-foreground" : "bg-primary-soft text-primary")}>{whenText(job)}</span>
          <span className="text-muted tabular-nums">
            {toBanglaNumber(job.responseCount)}/{toBanglaNumber(MAX_RESPONSES)} সাড়া
          </span>
          {job.photoCount > 0 && (
            <span className="inline-flex items-center gap-0.5 text-muted">
              <Images className="h-3 w-3" aria-hidden="true" />
              {toBanglaNumber(job.photoCount)}
            </span>
          )}
          {closes && (
            <span className={cn("inline-flex items-center gap-1", closes.isSoon ? "font-semibold text-warning-foreground" : "text-muted")}>
              <Clock3 className="h-3 w-3" aria-hidden="true" />
              {closes.text}
            </span>
          )}
        </span>
      </span>
      <span className="shrink-0">
        {status ? (
          <span data-my-response className={cn("rounded-md px-2 py-0.5 text-[11px] font-bold", status.tone)}>
            {status.label}
          </span>
        ) : (
          <span className="rounded-md bg-primary px-2 py-0.5 text-[11px] font-bold text-primary-foreground">আমি পারব</span>
        )}
      </span>
    </>
  );
  const className = cn("relative flex w-full items-start gap-3 px-4 py-3 text-left transition-colors", isActive ? "bg-primary-soft/70" : "hover:bg-primary-soft/35");
  return (
    <li>
      {href ? (
        <Link href={href} data-job={job.code} className={className}>
          {content}
        </Link>
      ) : (
        <button type="button" data-job={job.code} aria-current={isActive || undefined} onClick={() => onSelect(job.code)} className={className}>
          {content}
        </button>
      )}
    </li>
  );
};

// কাছের কাজ — বড় পর্দায় split view: বাঁয়ে তালিকা, ডানে বাছা কাজের বিবরণ আর "আমি পারব" (পাতা বদলায় না); ফোনে চাপলে কাজের পাতা
const MistriJobsPage = () => {
  const { data, isLoading, isFetching } = useGetNearbyJobsQuery(undefined, { pollingInterval: 120000, refetchOnMountOrArgChange: 30 });
  const [tab, setTab] = useState("all");
  const [sort, setSort] = useState("urgent");
  const [activeCode, setActiveCode] = useState(null);
  const [now] = useState(() => Date.now());
  const rootRef = useRef(null);
  const isWide = useIsWide(rootRef);
  const rows = data?.data ?? [];

  const counts = { all: rows.length, open: rows.filter((job) => !hasResponded(job)).length, mine: rows.filter(hasResponded).length };
  const fresh = rows.filter((job) => job.isNew).length;
  const shown = rows
    .filter((job) => (tab === "open" ? !hasResponded(job) : tab === "mine" ? hasResponded(job) : true))
    .sort((a, b) => {
      if (sort === "near") return a.distance - b.distance;
      if (sort === "new") return new Date(b.createdAt) - new Date(a.createdAt);
      return a.day.localeCompare(b.day) || WHEN_ORDER[a.when] - WHEN_ORDER[b.when] || a.distance - b.distance;
    });
  // বাছা কাজ তালিকায় না থাকলে (ট্যাব বদলালে) প্রথমটা
  const active = shown.find((job) => job.code === activeCode) ?? shown[0] ?? null;

  return (
    <div ref={rootRef} data-jobs className="@container flex flex-col gap-4">
      {/* উপরে গাঢ় সবুজ সরু অংশ — শিরোনাম আর তিনটা সংখ্যা */}
      <section className="relative isolate overflow-hidden rounded-2xl bg-linear-to-br from-sidebar via-sidebar to-sidebar-end p-4 shadow-card @xl:p-5">
        <div className="absolute -top-16 -right-10 -z-10 h-48 w-48 rounded-full bg-sidebar-accent/15 blur-3xl" aria-hidden="true" />
        <div className="flex flex-col gap-3 @2xl:flex-row @2xl:items-center @2xl:justify-between">
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-sidebar-foreground @xl:text-2xl">কাছের কাজ</h1>
            <p className="mt-0.5 max-w-xl text-sm text-sidebar-foreground/75">আপনার এলাকা আর কাজের ধরনে গ্রাহকের পোস্ট। পারলে &quot;আমি পারব&quot; চাপুন — গ্রাহক বাছলে দুজনেই নম্বর পাবেন, দাম ফোনে ঠিক করবেন।</p>
          </div>
          {rows.length > 0 && (
            <div data-jobs-count className="grid shrink-0 grid-cols-3 gap-2">
              <Stat label="নতুন" value={fresh} isAlert />
              <Stat label="সাড়া দেইনি" value={counts.open} />
              <Stat label="সাড়া দিয়েছি" value={counts.mine} />
            </div>
          )}
        </div>
      </section>

      {isLoading ? (
        <div className="grid gap-4 @4xl:grid-cols-[360px_minmax(0,1fr)]">
          <Skeleton className="h-96 w-full" />
          <Skeleton className="hidden h-96 w-full @4xl:block" />
        </div>
      ) : rows.length === 0 ? (
        <div data-jobs-empty className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card @xl:flex-row @xl:items-center @xl:p-5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <Inbox className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-bold">এখন কাছে কোনো কাজ নেই</p>
            <p className="text-sm text-muted">নতুন কাজ এলে নোটিশ পাবেন। প্রোফাইলে কাজের ধরন আর এলাকা ঠিক আছে কি না দেখে নিন।</p>
          </div>
          <Link href="/mistri/profile" className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-primary/15 bg-primary-soft/70 px-4 text-sm font-semibold text-primary hover:bg-primary-soft">
            <Settings2 className="h-4 w-4" aria-hidden="true" />
            কাজের ধরন আর এলাকা দেখুন
          </Link>
        </div>
      ) : (
        <div className={cn("grid items-start gap-4", isWide && "grid-cols-[360px_minmax(0,1fr)]")}>
          {/* বাঁয়ে — ট্যাব, সাজানো আর তালিকা */}
          <section data-job-feed className={cn("flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-card", isWide && "sticky top-20 max-h-[calc(100dvh-6rem)]")}>
            <div className="flex flex-col gap-2 border-b border-border bg-linear-to-b from-primary-soft/50 to-surface p-3">
              <div role="tablist" aria-label="কাজ বাছুন" className="flex gap-1 rounded-lg bg-surface/80 p-1 shadow-input">
                {TABS.map(({ value, label }) => (
                  <button key={value} type="button" role="tab" aria-selected={tab === value} data-jobs-tab={value} onClick={() => setTab(value)} className={cn("flex min-h-8 flex-1 items-center justify-center gap-1 rounded-md px-2 text-xs font-semibold whitespace-nowrap transition-colors", tab === value ? "bg-primary text-primary-foreground" : "text-muted hover:text-primary")}>
                    {label}
                    <span className={cn("rounded px-1 tabular-nums", tab === value ? "bg-white/20" : "bg-background")}>{toBanglaNumber(counts[value])}</span>
                  </button>
                ))}
              </div>
              <Select id="jobSort" aria-label="সাজানো" compact options={SORTS} value={sort} onChange={(e) => setSort(e.target.value)} />
            </div>
            {shown.length === 0 ? (
              <p className="px-4 py-10 text-center text-sm text-muted">এখানে কিছু নেই — অন্য ট্যাব দেখুন।</p>
            ) : (
              <ul className={cn("divide-y divide-border overflow-y-auto", isFetching && "opacity-70")}>
                {shown.map((job) =>
                  isWide ? <JobRow key={job.code} job={job} now={now} isActive={active?.code === job.code} onSelect={setActiveCode} /> : <JobRow key={job.code} job={job} now={now} href={`/mistri/jobs/${job.code}`} />
                )}
              </ul>
            )}
          </section>

          {/* ডানে — বাছা কাজের বিবরণ আর "আমি পারব"; শুধু বড় পর্দায় */}
          {isWide && (
            <section data-job-side className="min-w-0">
              {active ? (
                <MistriJobDetail key={active.code} code={active.code} isPane />
              ) : (
                <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-border bg-surface/70 px-4 py-16 text-center text-sm text-muted">
                  <MousePointerClick className="h-6 w-6" aria-hidden="true" />
                  একটা কাজ বাছুন
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
};

export default MistriJobsPage;
