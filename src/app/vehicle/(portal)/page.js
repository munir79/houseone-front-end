"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight, ArrowUpRight, BadgeCheck, BarChart3, CalendarCheck, CalendarClock, CheckCircle2, ExternalLink, Gavel, Inbox, Lock, MapPin, Phone, Sparkles, Truck, Wrench } from "lucide-react";
import BusyToggle from "@/components/provider/BusyToggle";
import ScoreRing from "@/components/engineer/ScoreRing";
import ManagerLeaveCard from "@/components/vehicle/ManagerLeaveCard";
import Card from "@/components/ui/Card";
import Skeleton from "@/components/ui/Skeleton";
import { BOOKING_KINDS, BOOKING_SIZES, BOOKING_SLOTS, dayText, labelOf } from "@/lib/bookingOptions";
import { cn } from "@/lib/cn";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { vehiclePath, vehicleTypesText } from "@/lib/vehicleOptions";
import { SCORE_TEXT, tipText } from "@/lib/vehicleRules";
import { useGetMyProfileQuery } from "@/redux/features/auth/authApi";
import { useGetMyVehicleProfileQuery, useGetVehicleDashboardQuery } from "@/redux/features/vehicle/vehicleApi";

const MAX_BIDS = 10;

// বাংলাদেশের সময় ধরে — সকাল, দুপুর, সন্ধ্যা
const greetingOf = (now = new Date()) => {
  const hour = (now.getUTCHours() + 6) % 24;
  if (hour >= 4 && hour < 12) return "শুভ সকাল";
  if (hour >= 12 && hour < 17) return "শুভ দুপুর";
  return "শুভ সন্ধ্যা";
};

// আগের সময়ের তুলনায় — আগে কিছু না থাকলে শুধু "নতুন"
const trendOf = (current, previous) => {
  if (!previous) return current > 0 ? { label: "নতুন", isUp: true } : null;
  const change = Math.round(((current - previous) / previous) * 100);
  return { label: `${change > 0 ? "+" : ""}${toBanglaNumber(change)}%`, isUp: change >= 0 };
};

const bdToday = () => new Date(Date.now() + 6 * 3600000).toISOString().slice(0, 10);
const taka = (value) => `৳${toBanglaNumber(Number(value).toLocaleString("en-IN"))}`;
const slotText = (slot) => {
  const item = BOOKING_SLOTS.find(({ value }) => value === slot);
  return item ? `${item.label} (${item.hint})` : slot;
};

// উপরের সবুজ অংশের সংখ্যা — চাপলে সেই পাতায়
const Kpi = ({ href, icon: Icon, label, value, hint, trend, dot }) => (
  <Link href={href} data-kpi={label} className="group flex min-w-0 flex-col gap-2 rounded-2xl border border-sidebar-foreground/15 bg-sidebar-foreground/8 p-3.5 backdrop-blur-sm transition-colors hover:bg-sidebar-foreground/14 sm:p-4">
    <span className="flex items-center justify-between gap-2">
      <span className="flex min-w-0 items-center gap-1.5 text-xs leading-tight font-semibold text-sidebar-foreground/75 sm:gap-2 sm:text-sm">
        <Icon className="h-4 w-4 shrink-0 text-sidebar-accent" aria-hidden="true" />
        <span>{label}</span>
      </span>
      {dot && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-danger ring-2 ring-sidebar" aria-hidden="true" />}
    </span>
    <span className="flex items-end gap-2">
      <span className="text-3xl leading-none font-bold text-sidebar-foreground tabular-nums">{toBanglaNumber(value)}</span>
      {trend && <span className={cn("mb-0.5 rounded-md px-1.5 py-0.5 text-xs font-bold", trend.isUp ? "bg-sidebar-accent/20 text-sidebar-accent" : "bg-danger/25 text-white")}>{trend.label}</span>}
    </span>
    <span className="line-clamp-2 text-xs leading-snug text-sidebar-foreground/70">{hint}</span>
  </Link>
);

const SectionTitle = ({ icon: Icon, title, href, linkLabel }) => (
  <div className="flex items-center justify-between gap-2">
    <h2 className="flex items-center gap-2 text-base font-bold">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-soft text-primary">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      {title}
    </h2>
    {href && (
      <Link href={href} className="flex shrink-0 items-center gap-1 text-sm font-semibold text-primary hover:underline">
        {linkLabel}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    )}
  </div>
);

const EmptyBox = ({ icon: Icon, title, text }) => (
  <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border bg-background/60 px-4 py-7 text-center">
    <Icon className="h-8 w-8 text-muted" aria-hidden="true" />
    <p className="font-semibold">{title}</p>
    {text && <p className="max-w-sm text-sm text-muted">{text}</p>}
  </div>
);

// একটা পাকা কাজ — কখন, কোথা থেকে কোথায়, গ্রাহক, দাম, কোন গাড়ি
const JobRow = ({ job, needsVehicle }) => (
  <li data-dash-job={job.code} className="flex flex-col gap-2 rounded-xl border border-border bg-background/60 p-3 @lg:flex-row @lg:items-center @lg:gap-4">
    <span className="flex w-fit shrink-0 items-center gap-1.5 rounded-lg bg-primary-soft px-2.5 py-1 text-sm font-semibold whitespace-nowrap text-primary @lg:w-44">
      <CalendarClock className="h-4 w-4 shrink-0" aria-hidden="true" />
      {slotText(job.slot)}
    </span>
    <span className="min-w-0 flex-1">
      <span className="flex flex-wrap items-center gap-2">
        <Link href={`/vehicle/requests/${job.code}`} className="font-semibold hover:text-primary hover:underline">
          {labelOf(BOOKING_KINDS, job.kind)}
        </Link>
        <span className="text-sm font-bold tabular-nums">{taka(job.price)}</span>
        {job.hasDateChange && <span className="rounded-md bg-warning-soft px-1.5 py-0.5 text-[11px] font-bold text-warning-foreground">তারিখ বদলের অনুরোধ</span>}
      </span>
      <span className="mt-0.5 flex items-center gap-1 text-sm text-muted">
        <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate">
          {job.from.areaName} → {job.to.areaName}
          {job.from.district !== job.to.district ? `, ${job.to.district}` : ""}
        </span>
      </span>
      <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
        <a href={`tel:${job.contactPhone}`} className="flex items-center gap-1 font-semibold text-primary hover:underline">
          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
          {job.contactName} · {toBanglaNumber(job.contactPhone)}
        </a>
        {job.vehicle ? (
          <span className="flex items-center gap-1 text-muted">
            <Truck className="h-3.5 w-3.5" aria-hidden="true" />
            {job.vehicle.typeName}
            {job.vehicle.driverName ? ` · ${job.vehicle.driverName}` : ""}
          </span>
        ) : (
          needsVehicle && (
            <Link href="/vehicle/bookings" data-dash-unassigned className="flex items-center gap-1 rounded-md bg-warning-soft px-1.5 py-0.5 font-bold text-warning-foreground hover:underline">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              গাড়ি বসানো হয়নি · বসান
            </Link>
          )
        )}
      </span>
    </span>
  </li>
);

// নতুন অনুরোধ — কী, কোথা থেকে কোথায়, কবে, কয়টা বিড এসেছে
const RequestRow = ({ request }) => (
  <li>
    <Link href={`/vehicle/requests/${request.code}`} data-dash-request={request.code} className="group flex flex-col gap-2 rounded-xl border border-border bg-background/60 p-3 transition-colors hover:border-primary/50 hover:bg-primary-soft/40 @lg:flex-row @lg:items-center @lg:gap-4">
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">{labelOf(BOOKING_KINDS, request.kind)}</span>
          {request.isNew && <span className="rounded-md bg-danger px-1.5 py-0.5 text-[11px] font-bold text-white">নতুন</span>}
        </span>
        <span className="mt-0.5 flex items-center gap-1 text-sm text-muted">
          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {request.from.areaName} → {request.to.areaName}
            {request.from.district !== request.to.district ? `, ${request.to.district}` : ""}
          </span>
        </span>
        <span className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs">
          <span className="rounded-md bg-primary-soft px-2 py-0.5 font-semibold text-primary">
            {dayText(request.day)} · {labelOf(BOOKING_SLOTS, request.slot)}
          </span>
          {request.size && <span className="rounded-md bg-background px-2 py-0.5 font-medium">{labelOf(BOOKING_SIZES, request.size)}</span>}
          {request.vehicleTypeName && <span className="rounded-md bg-background px-2 py-0.5 font-medium">{request.vehicleTypeName}</span>}
          {request.distanceKm !== null && <span className="text-muted">{toBanglaNumber(request.distanceKm)} কিমি দূরে</span>}
          <span className="text-muted">
            {toBanglaNumber(request.bidCount)}/{toBanglaNumber(MAX_BIDS)} বিড
          </span>
        </span>
      </span>
      <span className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors group-hover:bg-primary-hover">
        <Gavel className="h-4 w-4" aria-hidden="true" />
        দাম দিন
      </span>
    </Link>
  </li>
);

const FLEET_STATE = {
  free: { label: "ফাঁকা", icon: CheckCircle2, tone: "bg-success-soft text-success-foreground" },
  booked: { label: "বুকিং আছে", icon: Truck, tone: "bg-primary-soft text-primary" },
  overLimit: { label: "package এর বাইরে", icon: Lock, tone: "bg-background text-muted" },
  repair: { label: "এখন বন্ধ", icon: Wrench, tone: "bg-warning-soft text-warning-foreground" },
};

const FleetCard = ({ vehicle }) => {
  const state = FLEET_STATE[vehicle.state];
  return (
    <li data-dash-fleet={vehicle.state} className="flex items-center gap-3 rounded-xl border border-border bg-background/60 p-2.5">
      {vehicle.photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={vehicle.photo} alt={vehicle.typeName} loading="lazy" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
      ) : (
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
          <Truck className="h-5 w-5" aria-hidden="true" />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">
          {vehicle.typeName}
          {vehicle.tons ? ` · ${toBanglaNumber(vehicle.tons)} টন` : ""}
        </span>
        <span className="block truncate text-xs text-muted">{vehicle.driverName || "চালকের নাম নেই"}</span>
      </span>
      <span className={cn("flex shrink-0 flex-col items-end gap-0.5 rounded-lg px-2 py-1 text-xs font-bold", state.tone)}>
        <span className="flex items-center gap-1">
          <state.icon className="h-3.5 w-3.5" aria-hidden="true" />
          {state.label}
        </span>
        {vehicle.state === "booked" && <span className="font-medium">{vehicle.slots.map((slot) => labelOf(BOOKING_SLOTS, slot)).join(", ")}</span>}
      </span>
    </li>
  );
};

const StatLine = ({ label, value, trend }) => (
  <li className="flex items-center justify-between gap-2 py-2 text-sm">
    <span className="text-muted">{label}</span>
    <span className="flex items-center gap-2">
      <span className="font-bold tabular-nums">{value}</span>
      {trend && <span className={cn("rounded-md px-1.5 py-0.5 text-[11px] font-bold", trend.isUp ? "bg-success-soft text-success-foreground" : "bg-danger-soft text-danger-foreground")}>{trend.label}</span>}
    </span>
  </li>
);

const DashboardSkeleton = () => (
  <>
    <Skeleton className="h-64 w-full rounded-3xl" />
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
      <Skeleton className="h-72 w-full" />
      <Skeleton className="h-72 w-full" />
    </div>
  </>
);

// গাড়িওয়ালার ড্যাশবোর্ড — উপরে সবুজ অংশে ৪টা সংখ্যা; বাঁয়ে আজ-কালের বুকিং আর নতুন অনুরোধ, ডানে score, ৩০ দিনের হিসাব আর গাড়ির অবস্থা
// ম্যানেজার শুধু কাজের অংশ দেখেন
const VehicleDashboardPage = () => {
  const { data: mine } = useGetMyVehicleProfileQuery();
  const { data: account } = useGetMyProfileQuery();
  const { data, isLoading } = useGetVehicleDashboardQuery(undefined, { refetchOnMountOrArgChange: 30, pollingInterval: 300000 });
  const profile = mine?.data;
  const dash = data?.data;
  if (!profile || isLoading || !dash) return <DashboardSkeleton />;

  const isOwner = dash.role === "owner";
  const today = bdToday();
  const needsVehicle = profile.vehicles.length > 1;
  const groups = [
    { key: "today", title: "আজ", jobs: dash.jobs.filter(({ day }) => day === today) },
    { key: "tomorrow", title: "কাল", jobs: dash.jobs.filter(({ day }) => day !== today) },
  ];
  const { stats, strength } = dash;
  const contacts = stats ? stats.current.calls + stats.current.whatsapps : 0;
  const winRate = stats?.bids.current.bids ? Math.round((stats.bids.current.won / stats.bids.current.bids) * 100) : null;

  // পাশের menu জায়গা নেয় — তাই পর্দার মাপ নয়, এই অংশের নিজের চওড়া ধরে সাজানো (@container)
  return (
    <div data-dash className="@container flex flex-col gap-4">
      {profile.isHidden && (
        <div data-under-review role="alert" className="flex items-start gap-3 rounded-2xl border border-warning bg-warning-soft p-4 text-warning-foreground">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <p className="font-bold">{profile.hiddenReason === "suspended" ? "আপনার প্রোফাইল বন্ধ করা হয়েছে" : "আপনার প্রোফাইল যাচাই হচ্ছে"}</p>
            <p className="text-sm">
              {profile.hiddenReason === "suspended" ? "গ্রাহকের অভিযোগ যাচাই করে প্রোফাইল খোঁজা থেকে সরানো হয়েছে।" : "কয়েকজন গ্রাহক রিপোর্ট করেছেন। Grihox যাচাই শেষ না করা পর্যন্ত খোঁজায় দেখাবে না। আপনার account আর তথ্য ঠিক থাকবে।"}
            </p>
          </div>
        </div>
      )}

      {/* উপরের সবুজ অংশ — পুরো পাতা সাদা নয় */}
      <section data-dash-hero className="relative isolate overflow-hidden rounded-3xl bg-linear-to-br from-sidebar via-sidebar to-sidebar-end p-4 shadow-card sm:p-6">
        <div className="absolute -top-24 -right-16 -z-10 h-64 w-64 rounded-full bg-sidebar-accent/15 blur-3xl" aria-hidden="true" />
        <div className="absolute -bottom-28 left-1/3 -z-10 h-56 w-56 rounded-full bg-primary/40 blur-3xl" aria-hidden="true" />
        <div className="flex flex-col gap-4 @xl:flex-row @xl:items-start @xl:justify-between">
          <div className="min-w-0">
            <p className="text-sm font-medium text-sidebar-accent">{greetingOf()}</p>
            <h1 className="mt-0.5 flex flex-wrap items-center gap-2 text-2xl font-bold wrap-break-word text-sidebar-foreground sm:text-3xl">
              {isOwner ? profile.name : account?.data?.name}
              {isOwner && profile.isVerified && <BadgeCheck className="h-6 w-6 text-sidebar-accent" aria-label="যাচাই করা" />}
            </h1>
            <p data-manager-of={isOwner ? undefined : ""} className="mt-1 text-sm wrap-break-word text-sidebar-foreground/75">
              {isOwner ? (
                vehicleTypesText(profile.vehicles) || "কোনো চালু গাড়ি নেই"
              ) : (
                <>
                  আপনি <span className="font-semibold text-sidebar-foreground">{profile.name}</span> এর ম্যানেজার · {vehicleTypesText(profile.vehicles)}
                </>
              )}
            </p>
          </div>
          <div className={cn("grid gap-2 @xl:flex @xl:shrink-0", isOwner ? "grid-cols-1 @sm:grid-cols-2" : "grid-cols-1")}>
            <Link href="/vehicle/requests" data-dash-requests-cta className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg bg-sidebar-accent px-4 text-sm font-semibold text-sidebar transition-opacity hover:opacity-90">
              <Inbox className="h-4 w-4" aria-hidden="true" />
              নতুন অনুরোধ দেখুন
            </Link>
            {isOwner && (
              <a href={vehiclePath(profile)} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-sidebar-foreground/25 px-4 text-sm font-semibold text-sidebar-foreground transition-colors hover:bg-sidebar-foreground/10">
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                গ্রাহক যেমন দেখেন
              </a>
            )}
          </div>
        </div>

        <div data-dash-kpis className="mt-5 grid grid-cols-2 gap-2.5 @md:gap-3 @2xl:grid-cols-4">
          <Kpi href="/vehicle/requests" icon={Inbox} label="নতুন অনুরোধ" value={dash.newRequests} hint={dash.openRequests ? `${toBanglaNumber(dash.openRequests)}টায় এখনো দাম দেননি` : "এখন খোলা অনুরোধ নেই"} dot={dash.newRequests > 0} />
          <Kpi href="/vehicle/bids" icon={Gavel} label="অপেক্ষায় বিড" value={dash.pendingBids} hint="গ্রাহক এখনো বাছেননি" />
          <Kpi href="/vehicle/bookings" icon={CalendarCheck} label="আজকের বুকিং" value={dash.todayJobs} hint={dash.jobs.length > dash.todayJobs ? `কাল আরও ${toBanglaNumber(dash.jobs.length - dash.todayJobs)}টা` : "কালকের কোনো বুকিং নেই"} />
          <Kpi href="/vehicle/bookings" icon={CheckCircle2} label="এই মাসে কাজ" value={dash.done.thisMonth} hint={`গত মাসে ${toBanglaNumber(dash.done.lastMonth)}টা`} trend={trendOf(dash.done.thisMonth, dash.done.lastMonth)} />
        </div>
      </section>

      <div className="grid grid-cols-1 items-start gap-4 @4xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* বাঁয়ে — আজ আর কালের বুকিং, নতুন অনুরোধ, কাজ নিচ্ছি কিনা */}
        <div className="flex flex-col gap-4">
          <Card data-dash-jobs className="flex flex-col gap-4">
            <SectionTitle icon={CalendarCheck} title="আজ আর কাল" href="/vehicle/bookings" linkLabel="সব বুকিং" />
            {dash.jobs.length ? (
              groups.map(
                (group) =>
                  group.jobs.length > 0 && (
                    <div key={group.key} data-dash-day={group.key} className="flex flex-col gap-2">
                      <p className="text-sm font-bold text-muted">
                        {group.title} · {dayText(group.jobs[0].day)}
                      </p>
                      <ul className="flex flex-col gap-2.5">
                        {group.jobs.map((job) => (
                          <JobRow key={job.code} job={job} needsVehicle={needsVehicle} />
                        ))}
                      </ul>
                    </div>
                  )
              )
            ) : (
              <EmptyBox icon={CalendarCheck} title="আজ আর কাল কোনো বুকিং নেই" text="নতুন অনুরোধে দাম দিন — গ্রাহক বাছলে এখানে দেখাবে।" />
            )}
          </Card>

          <Card data-dash-latest className="flex flex-col gap-4">
            <SectionTitle icon={Inbox} title="নতুন অনুরোধ" href="/vehicle/requests" linkLabel="সব দেখুন" />
            {dash.requests.length ? (
              <ul className="flex flex-col gap-2.5">
                {dash.requests.map((request) => (
                  <RequestRow key={request.code} request={request} />
                ))}
              </ul>
            ) : (
              <EmptyBox icon={Inbox} title="এখন নতুন অনুরোধ নেই" text="আপনার এলাকায় কেউ অনুরোধ দিলেই এখানে আসবে। এলাকা আর গাড়ির তালিকা ঠিক রাখুন।" />
            )}
          </Card>

          <div data-dash-availability>
            <BusyToggle isBusy={profile.isBusy} />
          </div>
          {!isOwner && <ManagerLeaveCard profile={profile} />}
        </div>

        {/* ডানে — score, ৩০ দিনের হিসাব (মালিক), গাড়ির অবস্থা */}
        <div className="grid grid-cols-1 items-start gap-4 @xl:grid-cols-2 @4xl:grid-cols-1">
          {strength && (
            <Card data-dash-strength className="flex flex-col gap-4 bg-linear-to-br from-surface to-primary-soft/60">
              <SectionTitle icon={Sparkles} title="খোঁজার নম্বর" href="/vehicle/plan" linkLabel="নিয়ম" />
              <div className="flex items-center gap-4">
                <ScoreRing score={strength.score} />
                <div className="min-w-0 text-sm">
                  {strength.proFirst && (
                    <p data-dash-pro className="mb-1 inline-flex items-center gap-1 rounded-md bg-sidebar px-2 py-0.5 text-xs font-bold text-sidebar-accent">
                      <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      PRO · দূরত্বের দলে আগে
                    </p>
                  )}
                  <p className={cn(strength.premium.reason === "full" ? "text-muted" : "font-medium text-warning-foreground")}>{SCORE_TEXT.bn.premium[strength.premium.reason]}</p>
                  {strength.marks.count >= 2 && <p className="mt-1 font-medium text-danger">{SCORE_TEXT.bn.marksWarning}</p>}
                </div>
              </div>
              {/* Free — Pro নিলে কত হতো, আর খোঁজায় আগে */}
              {strength.withPro !== null && (
                <div data-dash-upsell className="flex flex-col gap-1 rounded-lg border border-warning/30 bg-warning-soft/60 px-3 py-2.5 text-sm">
                  <p className="font-semibold">Pro নিলে আপনার score হবে {toBanglaNumber(strength.withPro)}</p>
                  <p className="text-muted">খোঁজায় দূরত্বের দলে আগে থাকবেন, নতুন অনুরোধের নোটিশ সাথে সাথে পাবেন।</p>
                </div>
              )}
              {strength.tips.length > 0 && (
                <ul className="flex flex-col gap-2">
                  {strength.tips.map((tip) => (
                    <li key={tip.key}>
                      <Link href={tip.href} data-dash-tip={tip.key} className="flex items-center gap-3 rounded-lg border border-border bg-surface px-3 py-2.5 text-sm transition-colors hover:border-primary/50">
                        <span className="min-w-0 flex-1 font-medium">{tipText("bn", tip)}</span>
                        <span className="shrink-0 rounded-md bg-success-soft px-1.5 py-0.5 text-xs font-bold text-success-foreground">+{toBanglaNumber(tip.points)}</span>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <details data-dash-parts className="group text-sm">
                <summary className="cursor-pointer list-none font-semibold text-primary hover:underline">কীভাবে হিসাব হয়?</summary>
                <ul className="mt-3 flex flex-col gap-2.5">
                  {strength.parts.map((part) => (
                    <li key={part.key} className="flex flex-col gap-1">
                      <span className="flex justify-between text-xs">
                        <span className="font-medium">
                          {SCORE_TEXT.bn.parts[part.key]}
                          {part.key === "rating" && !strength.isRated && <span className="font-normal text-muted"> ({SCORE_TEXT.bn.unrated})</span>}
                        </span>
                        <span className="text-muted tabular-nums">
                          {toBanglaNumber(part.points)}/{toBanglaNumber(part.max)}
                        </span>
                      </span>
                      <span className="h-1.5 overflow-hidden rounded-full bg-chart-track/60" aria-hidden="true">
                        <span className="block h-full rounded-full bg-primary" style={{ width: `${(part.points / part.max) * 100}%` }} />
                      </span>
                    </li>
                  ))}
                  {strength.marks.count > 0 && (
                    <li className="flex justify-between gap-2 text-xs font-medium text-danger">
                      <span>{SCORE_TEXT.bn.marks(strength.marks.count)}</span>
                      <span className="tabular-nums">{toBanglaNumber(strength.marks.points)}</span>
                    </li>
                  )}
                </ul>
              </details>
            </Card>
          )}

          {stats && (
            <Card data-dash-stats className="flex flex-col gap-2">
              <SectionTitle icon={BarChart3} title="শেষ ৩০ দিন" href="/vehicle/stats" linkLabel="বিস্তারিত" />
              <ul className="divide-y divide-border">
                <StatLine label="প্রোফাইল দেখেছেন" value={toBanglaNumber(stats.current.views)} trend={trendOf(stats.current.views, stats.previous.views)} />
                <StatLine label="নম্বর দেখেছেন" value={toBanglaNumber(stats.current.reveals)} trend={trendOf(stats.current.reveals, stats.previous.reveals)} />
                <StatLine label="ফোন / WhatsApp" value={toBanglaNumber(contacts)} trend={trendOf(contacts, stats.previous.calls + stats.previous.whatsapps)} />
                <StatLine label="বিড দিয়েছেন" value={toBanglaNumber(stats.bids.current.bids)} trend={trendOf(stats.bids.current.bids, stats.bids.previous.bids)} />
                <StatLine label="কাজ পেয়েছেন" value={winRate === null ? "—" : `${toBanglaNumber(stats.bids.current.won)}টা (${toBanglaNumber(winRate)}%)`} />
              </ul>
            </Card>
          )}

          {dash.fleet.length > 0 && (
            <Card data-dash-fleet-card className="flex flex-col gap-3">
              <SectionTitle icon={Truck} title="গাড়ির অবস্থা · আজ" href={isOwner ? "/vehicle/profile?tab=vehicles" : undefined} linkLabel="বদলান" />
              <ul className="flex flex-col gap-2">
                {dash.fleet.map((vehicle) => (
                  <FleetCard key={vehicle.id} vehicle={vehicle} />
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default VehicleDashboardPage;
