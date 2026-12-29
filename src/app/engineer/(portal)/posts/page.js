"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Inbox, MessageSquareText, MousePointerClick, Settings2 } from "lucide-react";
import LeadDetail from "@/components/engineer/LeadDetail";
import { CLOSING_SOON_DAYS, LeadCard, LeadRow, SAMPLE_STEPS, daysLeftOf, sampleLead } from "@/components/engineer/LeadParts";
import Select from "@/components/ui/Select";
import Skeleton from "@/components/ui/Skeleton";
import { BUILD_NEEDS } from "@/lib/buildOptions";
import { cn } from "@/lib/cn";
import { useGetBuildFeedQuery } from "@/redux/features/build/buildApi";
import { useGetResponseTemplatesQuery } from "@/redux/features/engineer/engineerApi";

// ট্যাব — সব খোলা, নতুন (না দেখা), সাড়া দিয়েছি, শিগগির বন্ধ (৩ দিন বা কম)
const TABS = [
  { value: "all", label: "All" },
  { value: "new", label: "New" },
  { value: "responded", label: "Responded" },
  { value: "soon", label: "Closing" },
];
const SORTS = [
  { value: "new", label: "Newest first" },
  { value: "closing", label: "Closing soon first" },
];
// এর চেয়ে চওড়া হলে পাশাপাশি তালিকা আর বিবরণ (sidebar বাদ দিয়ে এই অংশের নিজের চওড়া)
const SPLIT_MIN_WIDTH = 880;
const isResponded = (lead) => lead.myResponse && lead.myResponse !== "withdrawn";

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

const Stat = ({ label, value, isAlert }) => (
  <span className="flex min-w-0 flex-col rounded-xl border border-sidebar-foreground/15 bg-sidebar-foreground/8 px-3 py-2">
    <span className="text-[11px] font-semibold tracking-wide text-sidebar-foreground/70 uppercase">{label}</span>
    <span className="flex items-center gap-1.5 text-xl font-bold text-sidebar-foreground tabular-nums">
      {value}
      {isAlert && value > 0 && <span className="h-2 w-2 rounded-full bg-danger" aria-hidden="true" />}
    </span>
  </span>
);

// New Leads — বড় পর্দায় split view: বাঁয়ে ছোট সারির তালিকা, ডানে বাছা lead এর পুরো বিবরণ আর সাড়া (পাতা বদলায় না)
// ফোন/ট্যাবে শুধু তালিকা, চাপলে lead এর পাতা; কিছু না থাকলে নমুনা lead
const EngineerPostsPage = () => {
  const { data, isLoading, isFetching } = useGetBuildFeedQuery(undefined, { pollingInterval: 300000, refetchOnMountOrArgChange: 30 });
  const [tab, setTab] = useState("all");
  const [need, setNeed] = useState("");
  const [sort, setSort] = useState("new");
  const [activeCode, setActiveCode] = useState(null);
  const [now] = useState(() => Date.now());
  const rootRef = useRef(null);
  const isWide = useIsWide(rootRef);
  const leads = data?.data ?? [];
  const { data: templateData } = useGetResponseTemplatesQuery();
  const hasNoTemplates = templateData?.data?.templates.length === 0;

  const isSoon = (lead) => daysLeftOf(lead.closesAt, now) <= CLOSING_SOON_DAYS;
  const counts = { all: leads.length, new: leads.filter((lead) => lead.isNew).length, responded: leads.filter(isResponded).length, soon: leads.filter(isSoon).length };
  const shown = leads
    .filter((lead) => (tab === "new" ? lead.isNew : tab === "responded" ? isResponded(lead) : tab === "soon" ? isSoon(lead) : true))
    .filter((lead) => !need || lead.need === need)
    .sort((a, b) => (sort === "closing" ? new Date(a.closesAt) - new Date(b.closesAt) : new Date(b.createdAt) - new Date(a.createdAt)));
  const needOptions = BUILD_NEEDS.filter(({ value }) => leads.some((lead) => lead.need === value)).map(({ value, labelEn }) => ({ value, label: labelEn }));
  // বাছা lead তালিকায় না থাকলে (ট্যাব বদলালে) প্রথমটা
  const active = shown.find((lead) => lead.code === activeCode) ?? shown[0] ?? null;

  return (
    <div ref={rootRef} data-leads className="@container flex flex-col gap-4">
      {/* উপরে গাঢ় সবুজ সরু অংশ — শিরোনাম আর তিনটা সংখ্যা */}
      <section className="relative isolate overflow-hidden rounded-2xl bg-linear-to-br from-sidebar via-sidebar to-sidebar-end p-4 shadow-card @xl:p-5">
        <div className="absolute -top-16 -right-10 -z-10 h-48 w-48 rounded-full bg-sidebar-accent/15 blur-3xl" aria-hidden="true" />
        <div className="flex flex-col gap-3 @2xl:flex-row @2xl:items-center @2xl:justify-between">
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-sidebar-foreground @xl:text-2xl">New Leads</h1>
            <p className="mt-0.5 max-w-xl text-sm text-sidebar-foreground/75">Client projects in your work types and districts. Respond with your matching work.</p>
          </div>
          {leads.length > 0 && (
            <div data-leads-count className="grid shrink-0 grid-cols-3 gap-2">
              <Stat label="New" value={counts.new} isAlert />
              <Stat label="Open" value={counts.all} />
              <Stat label="Closing" value={counts.soon} />
            </div>
          )}
        </div>
      </section>

      {/* একটাও জমানো লেখা না থাকলে — বানালে চলে যায় */}
      {hasNoTemplates && (
        <Link href="/engineer/settings?tab=templates" data-templates-hint className="flex items-center gap-3 rounded-xl border border-primary/15 bg-primary-soft/70 px-3 py-2.5 text-sm text-primary transition-colors hover:border-primary/40">
          <MessageSquareText className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
          <span className="min-w-0 flex-1">
            <span className="font-semibold">Reply faster with templates</span> — save your reply once, send it in one tap.
          </span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      )}

      {isLoading ? (
        <div className="grid gap-4 @4xl:grid-cols-[360px_minmax(0,1fr)]">
          <Skeleton className="h-96 w-full" />
          <Skeleton className="hidden h-96 w-full @4xl:block" />
        </div>
      ) : leads.length === 0 ? (
        // কিছু নেই — নমুনা lead আর কীভাবে আসে
        <div data-leads-empty className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card @xl:flex-row @xl:items-center @xl:p-5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <Inbox className="h-6 w-6" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-bold">No open leads right now</p>
              <p className="text-sm text-muted">New client projects appear here and you get notified. Make sure your work types and districts are right so you don&apos;t miss any.</p>
            </div>
            <Link href="/engineer/profile" className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-primary/15 bg-primary-soft/70 px-4 text-sm font-semibold text-primary hover:bg-primary-soft">
              <Settings2 className="h-4 w-4" aria-hidden="true" />
              Check work types & districts
            </Link>
          </div>
          <p className="text-xs font-bold tracking-wide text-muted uppercase">Here is what a lead looks like</p>
          <LeadCard lead={sampleLead(now)} now={now} sample />
          <ol className="grid gap-3 @3xl:grid-cols-3">
            {SAMPLE_STEPS.map(({ icon: Icon, text }, index) => (
              <li key={text} className="flex items-start gap-3 rounded-xl border border-border bg-surface p-3.5 text-sm shadow-card">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">{index + 1}</span>
                <span className="min-w-0">
                  <Icon className="mb-1 h-4 w-4 text-primary" aria-hidden="true" />
                  {text}
                </span>
              </li>
            ))}
          </ol>
        </div>
      ) : (
        <div className={cn("grid items-start gap-4", isWide && "grid-cols-[360px_minmax(0,1fr)]")}>
          {/* বাঁয়ে — ট্যাব, filter আর ছোট সারির তালিকা */}
          <section data-lead-list className={cn("flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-card", isWide && "sticky top-20 max-h-[calc(100dvh-6rem)]")}>
            <div className="flex flex-col gap-2 border-b border-border bg-linear-to-b from-primary-soft/50 to-surface p-3">
              <div role="tablist" aria-label="Lead filter" className="flex gap-1 overflow-x-auto rounded-lg bg-surface/80 p-1 shadow-input [scrollbar-width:none]">
                {TABS.map(({ value, label }) => (
                  <button key={value} type="button" role="tab" aria-selected={tab === value} data-leads-tab={value} onClick={() => setTab(value)} className={cn("flex min-h-8 flex-1 shrink-0 items-center justify-center gap-1 rounded-md px-2 text-xs font-semibold whitespace-nowrap transition-colors", tab === value ? "bg-primary text-primary-foreground" : "text-muted hover:text-primary")}>
                    {label}
                    <span className={cn("rounded px-1 tabular-nums", tab === value ? "bg-white/20" : "bg-background")}>{counts[value]}</span>
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Select id="leadNeed" aria-label="Project type" compact options={[{ value: "", label: "All types" }, ...needOptions]} value={need} onChange={(e) => setNeed(e.target.value)} />
                <Select id="leadSort" aria-label="Sort" compact options={SORTS} value={sort} onChange={(e) => setSort(e.target.value)} />
              </div>
            </div>
            {shown.length === 0 ? (
              <p className="px-4 py-10 text-center text-sm text-muted">Nothing here — try another tab or type.</p>
            ) : (
              <ul className={cn("divide-y divide-border overflow-y-auto", isFetching && "opacity-70")}>
                {shown.map((lead) => (isWide ? <LeadRow key={lead.code} lead={lead} now={now} isActive={active?.code === lead.code} onSelect={(picked) => setActiveCode(picked.code)} /> : <LeadRow key={lead.code} lead={lead} now={now} href={`/engineer/posts/${lead.code}`} />))}
              </ul>
            )}
          </section>

          {/* ডানে — বাছা lead এর পুরো বিবরণ; শুধু বড় পর্দায় */}
          {isWide && (
            <section data-lead-pane className="min-w-0">
              {active ? (
                <LeadDetail key={active.code} code={active.code} isPane />
              ) : (
                <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-border bg-surface/70 px-4 py-16 text-center text-sm text-muted">
                  <MousePointerClick className="h-6 w-6" aria-hidden="true" />
                  Pick a lead to see the details
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
};

export default EngineerPostsPage;
