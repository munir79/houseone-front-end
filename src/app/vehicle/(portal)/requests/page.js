"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Clock3, Inbox, MapPin, MousePointerClick, Settings2 } from "lucide-react";
import RequestDetail from "@/components/vehicle/RequestDetail";
import Select from "@/components/ui/Select";
import Skeleton from "@/components/ui/Skeleton";
import { BOOKING_KINDS, BOOKING_SIZES, BOOKING_SLOTS, dayText, labelOf } from "@/lib/bookingOptions";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/formatMoney";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useGetVehicleRequestsQuery } from "@/redux/features/vehicle/vehicleApi";

const MAX_BIDS = 10;
const HOUR_MS = 60 * 60 * 1000;
// ট্যাব — সব, দাম দেইনি, দাম দিয়েছি
const TABS = [
  { value: "all", label: "সব" },
  { value: "open", label: "দাম দেইনি" },
  { value: "bid", label: "দাম দিয়েছি" },
];
const SORTS = [
  { value: "near", label: "কাছের আগে" },
  { value: "date", label: "কাজের তারিখ আগে" },
];
// এর চেয়ে চওড়া হলে পাশাপাশি তালিকা আর বিবরণ (sidebar বাদ দিয়ে এই অংশের নিজের চওড়া)
const SPLIT_MIN_WIDTH = 880;
const SLOT_ORDER = { morning: 0, noon: 1, afternoon: 2 };
const hasBid = (request) => request.myBid?.status === "active";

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

// বিড বন্ধ হতে কত বাকি — ৬ ঘণ্টার কম হলে কমলা
const closesText = (closesAt, now) => {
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

// তালিকার একটা সারি — কী, কোথা থেকে কোথায়, কবে, কত দূরে, কী লাগবে, কয়টা দাম, কত সময় বাকি
const RequestRow = ({ request, now, isActive = false, href, onSelect }) => {
  const closes = closesText(request.bidsCloseAt, now);
  const content = (
    <>
      <span className={cn("absolute inset-y-2 left-0 w-1 rounded-r-full transition-colors", isActive ? "bg-primary" : "bg-transparent")} aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span className={cn("truncate text-sm", request.isNew ? "font-bold" : "font-semibold")}>{labelOf(BOOKING_KINDS, request.kind)}</span>
          {request.isNew && <span className="rounded bg-danger px-1 py-px text-[10px] font-bold text-white">নতুন</span>}
          {request.isDirect && <span data-request-direct-tag className="shrink-0 rounded bg-primary px-1.5 py-px text-[10px] font-bold text-primary-foreground">শুধু আপনাকে</span>}
        </span>
        <span className="mt-0.5 flex items-center gap-1 text-xs text-muted">
          <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {request.from.areaName} → {request.to.areaName}
            {request.from.district !== request.to.district ? `, ${request.to.district}` : ""}
          </span>
        </span>
        <span className="mt-1.5 flex flex-wrap items-center gap-1 text-[11px]">
          <span className="rounded bg-primary-soft px-1.5 py-0.5 font-semibold text-primary">
            {dayText(request.day)} · {labelOf(BOOKING_SLOTS, request.slot)}
          </span>
          <span className="rounded bg-background px-1.5 py-0.5">{labelOf(BOOKING_SIZES, request.size)}</span>
          {(request.labourLoad || request.labourUnload) && <span className="rounded bg-background px-1.5 py-0.5">লেবার</span>}
          {request.packing && <span className="rounded bg-background px-1.5 py-0.5">প্যাকিং</span>}
        </span>
        <span className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px]">
          {request.distanceKm !== null && <span className="text-muted">{toBanglaNumber(request.distanceKm)} কিমি দূরে</span>}
          <span className="text-muted tabular-nums">
            {toBanglaNumber(request.bidCount)}/{toBanglaNumber(MAX_BIDS)} দাম
          </span>
          <span className={cn("inline-flex items-center gap-1", closes.isSoon ? "font-semibold text-warning-foreground" : "text-muted")}>
            <Clock3 className="h-3 w-3" aria-hidden="true" />
            {closes.text}
          </span>
        </span>
      </span>
      <span className="shrink-0">
        {hasBid(request) ? (
          <span data-my-bid className="rounded-md bg-success-soft px-2 py-0.5 text-[11px] font-bold text-success-foreground">
            {formatMoney(request.myBid.price)}
          </span>
        ) : (
          <span className="rounded-md bg-primary px-2 py-0.5 text-[11px] font-bold text-primary-foreground">দাম দিন</span>
        )}
      </span>
    </>
  );
  const className = cn("relative flex w-full items-start gap-3 px-4 py-3 text-left transition-colors", isActive ? "bg-primary-soft/70" : "hover:bg-primary-soft/35");
  return (
    <li>
      {href ? (
        <Link href={href} data-request={request.code} className={className}>
          {content}
        </Link>
      ) : (
        <button type="button" data-request={request.code} aria-current={isActive || undefined} onClick={() => onSelect(request.code)} className={className}>
          {content}
        </button>
      )}
    </li>
  );
};

// নতুন অনুরোধ — বড় পর্দায় split view: বাঁয়ে তালিকা, ডানে বাছা অনুরোধের বিবরণ আর দামের ফর্ম (পাতা বদলায় না)
// ফোন/ট্যাবে শুধু তালিকা, চাপলে অনুরোধের পাতা
const VehicleRequestsPage = () => {
  const { data, isLoading, isFetching } = useGetVehicleRequestsQuery(undefined, { pollingInterval: 120000, refetchOnMountOrArgChange: 30 });
  const [tab, setTab] = useState("all");
  const [sort, setSort] = useState("near");
  const [activeCode, setActiveCode] = useState(null);
  const [now] = useState(() => Date.now());
  const rootRef = useRef(null);
  const isWide = useIsWide(rootRef);
  const rows = data?.data ?? [];

  const counts = { all: rows.length, open: rows.filter((request) => !hasBid(request)).length, bid: rows.filter(hasBid).length };
  const fresh = rows.filter((request) => request.isNew).length;
  const shown = rows
    .filter((request) => (tab === "open" ? !hasBid(request) : tab === "bid" ? hasBid(request) : true))
    .sort((a, b) => (sort === "date" ? a.day.localeCompare(b.day) || SLOT_ORDER[a.slot] - SLOT_ORDER[b.slot] : (a.distanceKm ?? 0) - (b.distanceKm ?? 0)));
  // বাছা অনুরোধ তালিকায় না থাকলে (ট্যাব বদলালে) প্রথমটা
  const active = shown.find((request) => request.code === activeCode) ?? shown[0] ?? null;

  return (
    <div ref={rootRef} data-requests className="@container flex flex-col gap-4">
      {/* উপরে গাঢ় সবুজ সরু অংশ — শিরোনাম আর তিনটা সংখ্যা */}
      <section className="relative isolate overflow-hidden rounded-2xl bg-linear-to-br from-sidebar via-sidebar to-sidebar-end p-4 shadow-card @xl:p-5">
        <div className="absolute -top-16 -right-10 -z-10 h-48 w-48 rounded-full bg-sidebar-accent/15 blur-3xl" aria-hidden="true" />
        <div className="flex flex-col gap-3 @2xl:flex-row @2xl:items-center @2xl:justify-between">
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-sidebar-foreground @xl:text-2xl">নতুন অনুরোধ</h1>
            <p className="mt-0.5 max-w-xl text-sm text-sidebar-foreground/75">আপনার এলাকা আর গাড়ির সাথে মেলে এমন খোলা কাজ। অন্য গাড়িওয়ালারা আপনার দাম দেখেন না।</p>
          </div>
          {rows.length > 0 && (
            <div data-requests-count className="grid shrink-0 grid-cols-3 gap-2">
              <Stat label="নতুন" value={fresh} isAlert />
              <Stat label="দাম দেইনি" value={counts.open} />
              <Stat label="দাম দিয়েছি" value={counts.bid} />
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
        <div data-requests-empty className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card @xl:flex-row @xl:items-center @xl:p-5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <Inbox className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-bold">এখন কোনো খোলা অনুরোধ নেই</p>
            <p className="text-sm text-muted">আপনার এলাকায় কেউ অনুরোধ দিলেই নোটিশ পাবেন। গ্যারেজ, কত দূর যান আর গাড়ির তালিকা ঠিক আছে কি না দেখুন।</p>
          </div>
          <Link href="/vehicle/profile" className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-primary/15 bg-primary-soft/70 px-4 text-sm font-semibold text-primary hover:bg-primary-soft">
            <Settings2 className="h-4 w-4" aria-hidden="true" />
            এলাকা আর গাড়ি দেখুন
          </Link>
        </div>
      ) : (
        <div className={cn("grid items-start gap-4", isWide && "grid-cols-[360px_minmax(0,1fr)]")}>
          {/* বাঁয়ে — ট্যাব, সাজানো আর তালিকা */}
          <section data-request-feed className={cn("flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-card", isWide && "sticky top-20 max-h-[calc(100dvh-6rem)]")}>
            <div className="flex flex-col gap-2 border-b border-border bg-linear-to-b from-primary-soft/50 to-surface p-3">
              <div role="tablist" aria-label="অনুরোধ বাছুন" className="flex gap-1 rounded-lg bg-surface/80 p-1 shadow-input">
                {TABS.map(({ value, label }) => (
                  <button key={value} type="button" role="tab" aria-selected={tab === value} data-requests-tab={value} onClick={() => setTab(value)} className={cn("flex min-h-8 flex-1 items-center justify-center gap-1 rounded-md px-2 text-xs font-semibold whitespace-nowrap transition-colors", tab === value ? "bg-primary text-primary-foreground" : "text-muted hover:text-primary")}>
                    {label}
                    <span className={cn("rounded px-1 tabular-nums", tab === value ? "bg-white/20" : "bg-background")}>{toBanglaNumber(counts[value])}</span>
                  </button>
                ))}
              </div>
              <Select id="requestSort" aria-label="সাজানো" compact options={SORTS} value={sort} onChange={(e) => setSort(e.target.value)} />
            </div>
            {shown.length === 0 ? (
              <p className="px-4 py-10 text-center text-sm text-muted">এখানে কিছু নেই — অন্য ট্যাব দেখুন।</p>
            ) : (
              <ul className={cn("divide-y divide-border overflow-y-auto", isFetching && "opacity-70")}>
                {shown.map((request) =>
                  isWide ? (
                    <RequestRow key={request.code} request={request} now={now} isActive={active?.code === request.code} onSelect={setActiveCode} />
                  ) : (
                    <RequestRow key={request.code} request={request} now={now} href={`/vehicle/requests/${request.code}`} />
                  )
                )}
              </ul>
            )}
          </section>

          {/* ডানে — বাছা অনুরোধের বিবরণ আর দাম; শুধু বড় পর্দায় */}
          {isWide && (
            <section data-request-side className="min-w-0">
              {active ? (
                <RequestDetail key={active.code} code={active.code} isPane />
              ) : (
                <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-border bg-surface/70 px-4 py-16 text-center text-sm text-muted">
                  <MousePointerClick className="h-6 w-6" aria-hidden="true" />
                  একটা অনুরোধ বাছুন
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
};

export default VehicleRequestsPage;
