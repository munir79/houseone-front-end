"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight, ArrowUpRight, BadgeCheck, BarChart3, CheckCircle2, Clock3, ExternalLink, Hand, Inbox, MapPin, MessageCircle, Phone, PhoneCall, Sparkles } from "lucide-react";
import BusyToggle from "@/components/provider/BusyToggle";
import ScoreRing from "@/components/engineer/ScoreRing";
import Card from "@/components/ui/Card";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { whenText } from "@/lib/jobOptions";
import { mistriPath, radiusLabel, whatsappLink } from "@/lib/mistriOptions";
import { SCORE_TEXT, tipText } from "@/lib/mistriRules";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useGetMistriDashboardQuery, useGetMyMistriProfileQuery } from "@/redux/features/mistri/mistriApi";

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

// যোগাযোগ হয়েছে — কী কাজ, কোথায়, কবে লাগবে, গ্রাহককে ফোন বা WhatsApp
const ContactedRow = ({ job }) => (
  <li data-dash-contacted={job.code} className="flex flex-col gap-2 rounded-xl border border-border bg-background/60 p-3 @2xl:flex-row @2xl:items-center @2xl:gap-4">
    <span className={cn("flex w-fit shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1 text-sm font-semibold", job.when === "today" ? "bg-danger-soft text-danger-foreground" : "bg-primary-soft text-primary")}>
      <Clock3 className="h-4 w-4 shrink-0" aria-hidden="true" />
      {whenText(job)}
    </span>
    <span className="min-w-0 flex-1">
      <Link href={`/mistri/jobs/${job.code}`} className="font-semibold hover:text-primary hover:underline">
        {job.workTypeName}
      </Link>
      <span className="mt-0.5 flex items-center gap-1 text-sm text-muted">
        <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate">
          {job.areaName}
          {job.district ? `, ${job.district}` : ""}
        </span>
      </span>
    </span>
    <span className="flex flex-wrap items-center gap-2">
      <span className="text-sm font-semibold">{job.contactName}</span>
      <a href={`tel:${job.contactPhone}`} data-dash-call className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground hover:bg-primary-hover">
        <Phone className="h-3.5 w-3.5" aria-hidden="true" />
        {toBanglaNumber(job.contactPhone)}
      </a>
      <a href={whatsappLink(job.contactPhone, `আসসালামু আলাইকুম, Grihox এ আপনার ${job.workTypeName} এর কাজ নিয়ে কথা বলছি।`)} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-border bg-surface px-2.5 text-xs font-semibold text-success hover:bg-background">
        <MessageCircle className="h-4 w-4" aria-hidden="true" />
        WhatsApp
      </a>
    </span>
  </li>
);

// নতুন কাজ — কী, কোথায়, কবে, কয়জন সাড়া দিয়েছেন
const JobRow = ({ job, max }) => (
  <li>
    <Link href={`/mistri/jobs/${job.code}`} data-dash-job={job.code} className="group flex flex-col gap-2 rounded-xl border border-border bg-background/60 p-3 transition-colors hover:border-primary/50 hover:bg-primary-soft/40 @lg:flex-row @lg:items-center @lg:gap-4">
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">{job.workTypeName}</span>
          {job.isNew && <span className="rounded-md bg-danger px-1.5 py-0.5 text-[11px] font-bold text-white">নতুন</span>}
        </span>
        <span className="mt-0.5 flex items-center gap-1 text-sm text-muted">
          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {job.areaName}
            {job.district ? `, ${job.district}` : ""}
          </span>
        </span>
        <span className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs">
          <span className={cn("rounded-md px-2 py-0.5 font-semibold", job.when === "today" ? "bg-danger-soft text-danger-foreground" : "bg-primary-soft text-primary")}>{whenText(job)}</span>
          <span className="text-muted">{toBanglaNumber(job.distanceKm)} কিমি দূরে</span>
          <span className="text-muted">
            {toBanglaNumber(job.responseCount)}/{toBanglaNumber(max)} জন সাড়া দিয়েছেন
          </span>
        </span>
      </span>
      <span className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors group-hover:bg-primary-hover">
        <Hand className="h-4 w-4" aria-hidden="true" />
        আমি পারব
      </span>
    </Link>
  </li>
);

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

// মিস্ত্রির ড্যাশবোর্ড — উপরে সবুজ অংশে ৪টা সংখ্যা; বাঁয়ে যোগাযোগ হওয়া কাজ আর নতুন কাজ, ডানে score আর ৩০ দিনের হিসাব (গাড়ির ড্যাশবোর্ডের মতো)
const MistriDashboardPage = () => {
  const { data: mine } = useGetMyMistriProfileQuery();
  const { data, isLoading } = useGetMistriDashboardQuery(undefined, { refetchOnMountOrArgChange: 30, pollingInterval: 300000 });
  const profile = mine?.data;
  const dash = data?.data;
  if (!profile || isLoading || !dash) return <DashboardSkeleton />;

  const { stats, strength } = dash;
  const areas = (profile.areas?.length ? profile.areas.map(({ name }) => name) : [profile.areaName]).filter(Boolean);
  const hireRate = stats.responses.current.responses ? Math.round((stats.responses.current.hired / stats.responses.current.responses) * 100) : null;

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
              {profile.name}
              {profile.isVerified && <BadgeCheck className="h-6 w-6 text-sidebar-accent" aria-label="যাচাই করা" />}
            </h1>
            <p className="mt-1 text-sm wrap-break-word text-sidebar-foreground/75">{dash.workNames.join(", ") || "কাজের ধরন বাছুন"}</p>
            <p className="mt-0.5 flex items-start gap-1 text-xs text-sidebar-foreground/65">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="min-w-0 wrap-break-word">
                {areas.join(", ")} · {radiusLabel(profile.radiusKm) || `${toBanglaNumber(profile.radiusKm)} কিমি পর্যন্ত`}
              </span>
            </p>
          </div>
          <div className="grid grid-cols-1 gap-2 @sm:grid-cols-2 @xl:flex @xl:shrink-0">
            <Link href="/mistri/jobs" data-dash-jobs-cta className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg bg-sidebar-accent px-4 text-sm font-semibold text-sidebar transition-opacity hover:opacity-90">
              <Inbox className="h-4 w-4" aria-hidden="true" />
              কাছের কাজ দেখুন
            </Link>
            <a href={mistriPath(profile)} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-sidebar-foreground/25 px-4 text-sm font-semibold text-sidebar-foreground transition-colors hover:bg-sidebar-foreground/10">
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              গ্রাহক যেমন দেখেন
            </a>
          </div>
        </div>

        <div data-dash-kpis className="mt-5 grid grid-cols-2 gap-2.5 @md:gap-3 @2xl:grid-cols-4">
          <Kpi href="/mistri/jobs" icon={Inbox} label="কাছের নতুন কাজ" value={dash.newJobs} hint={dash.openJobs ? `${toBanglaNumber(dash.openJobs)}টায় এখনো সাড়া দেননি` : "এখন খোলা কাজ নেই"} dot={dash.newJobs > 0} />
          <Kpi href="/mistri/responses" icon={Hand} label="অপেক্ষায় সাড়া" value={dash.pendingResponses} hint="গ্রাহক এখনো যোগাযোগ করেননি" />
          <Kpi href="/mistri/responses" icon={CheckCircle2} label="এই মাসে কাজ পেয়েছেন" value={dash.hired.thisMonth} hint={`গত মাসে ${toBanglaNumber(dash.hired.lastMonth)}টা`} trend={trendOf(dash.hired.thisMonth, dash.hired.lastMonth)} />
          <Kpi href="/mistri/contacts" icon={PhoneCall} label="৩০ দিনে ফোন" value={dash.contacts.current} hint={`${toBanglaNumber(stats.current.reveals)} জন নম্বর দেখেছেন`} trend={trendOf(dash.contacts.current, dash.contacts.previous)} />
        </div>
      </section>

      <div className="grid grid-cols-1 items-start gap-4 @4xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* বাঁয়ে — যোগাযোগ হওয়া কাজ, নতুন কাজ, কাজ নিচ্ছি কিনা */}
        <div className="flex flex-col gap-4">
          <Card data-dash-contacted-card className="@container flex flex-col gap-4">
            <SectionTitle icon={Phone} title="যোগাযোগ হয়েছে" href="/mistri/responses" linkLabel="সব সাড়া" />
            {dash.contacted.length ? (
              <ul className="flex flex-col gap-2.5">
                {dash.contacted.map((job) => (
                  <ContactedRow key={job.code} job={job} />
                ))}
              </ul>
            ) : (
              <EmptyBox icon={Phone} title="এখন যোগাযোগ হওয়া কোনো কাজ নেই" text="গ্রাহক আপনার নম্বর নিলে এখানে দেখাবে — তখন ফোন করে কাজ পাকা করুন।" />
            )}
          </Card>

          <Card data-dash-latest className="flex flex-col gap-4">
            <SectionTitle icon={Inbox} title="নতুন কাজ" href="/mistri/jobs" linkLabel="সব দেখুন" />
            {dash.jobs.length ? (
              <ul className="flex flex-col gap-2.5">
                {dash.jobs.map((job) => (
                  <JobRow key={job.code} job={job} max={dash.maxResponses} />
                ))}
              </ul>
            ) : (
              <EmptyBox icon={Inbox} title="এখন কাছে নতুন কাজ নেই" text="আপনার এলাকায় কেউ পোস্ট দিলেই এখানে আসবে। কাজের ধরন আর এলাকা ঠিক রাখুন।" />
            )}
          </Card>

          <div data-dash-availability>
            <BusyToggle isBusy={profile.isBusy} />
          </div>
        </div>

        {/* ডানে — score আর ৩০ দিনের হিসাব */}
        <div className="grid grid-cols-1 items-start gap-4 @xl:grid-cols-2 @4xl:grid-cols-1">
          <Card data-dash-strength className="flex flex-col gap-4 bg-linear-to-br from-surface to-primary-soft/60">
            <SectionTitle icon={Sparkles} title="খোঁজার নম্বর" href="/mistri/plan" linkLabel="নিয়ম" />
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
                {strength.noShows.count >= 2 && <p className="mt-1 font-medium text-danger">{SCORE_TEXT.bn.noShowWarning}</p>}
              </div>
            </div>
            {/* Free — Pro নিলে কত হতো */}
            {strength.withPro !== null && (
              <div data-dash-upsell className="flex flex-col gap-1 rounded-lg border border-warning/30 bg-warning-soft/60 px-3 py-2.5 text-sm">
                <p className="font-semibold">Pro নিলে আপনার score হবে {toBanglaNumber(strength.withPro)}</p>
                <p className="text-muted">খোঁজায় দূরত্বের দলে আগে থাকবেন, সীমাহীন "আমি পারব", নতুন পোস্টের নোটিশ সাথে সাথে।</p>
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
                {strength.noShows.count > 0 && (
                  <li className="flex justify-between gap-2 text-xs font-medium text-danger">
                    <span>{SCORE_TEXT.bn.noShows(strength.noShows.count)}</span>
                    <span className="tabular-nums">{toBanglaNumber(strength.noShows.points)}</span>
                  </li>
                )}
              </ul>
            </details>
          </Card>

          <Card data-dash-stats className="flex flex-col gap-2">
            <SectionTitle icon={BarChart3} title="শেষ ৩০ দিন" href="/mistri/stats" linkLabel="বিস্তারিত" />
            <ul className="divide-y divide-border">
              <StatLine label="প্রোফাইল দেখেছেন" value={toBanglaNumber(stats.current.views)} trend={trendOf(stats.current.views, stats.previous.views)} />
              <StatLine label="নম্বর দেখেছেন" value={toBanglaNumber(stats.current.reveals)} trend={trendOf(stats.current.reveals, stats.previous.reveals)} />
              <StatLine label="ফোন / WhatsApp" value={toBanglaNumber(dash.contacts.current)} trend={trendOf(dash.contacts.current, dash.contacts.previous)} />
              <StatLine label="&quot;আমি পারব&quot; দিয়েছেন" value={toBanglaNumber(stats.responses.current.responses)} trend={trendOf(stats.responses.current.responses, stats.responses.previous.responses)} />
              <StatLine label="কাজ পেয়েছেন" value={hireRate === null ? "—" : `${toBanglaNumber(stats.responses.current.hired)}টা (${toBanglaNumber(hireRate)}%)`} />
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default MistriDashboardPage;
