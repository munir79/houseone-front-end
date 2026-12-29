"use client";

import ProLock from "@/components/billing/ProLock";
import { useState } from "react";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, CalendarRange, Layers, Lightbulb, PhoneCall } from "lucide-react";
import InsightsChart from "@/components/engineer/InsightsChart";
import SourceBars from "@/components/engineer/SourceBars";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useGetMistriInsightsQuery } from "@/redux/features/mistri/mistriApi";

const PERIODS = [7, 30, 90];
const METRICS = [
  { key: "views", label: "প্রোফাইল দেখা", short: "দেখা", unit: "বার দেখা" },
  { key: "reveals", label: "নম্বর দেখা", short: "নম্বর", unit: "বার নম্বর দেখা" },
  { key: "contacts", label: "ফোন + WhatsApp", short: "ফোন", unit: "বার চাপা" },
];
const WEEKDAYS = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র", "শনি"];
const WEEKDAYS_LONG = ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"];
const PARTS = [
  { key: "morning", label: "সকাল", hint: "৬–১২টা" },
  { key: "noon", label: "দুপুর", hint: "১২–৪টা" },
  { key: "afternoon", label: "বিকেল", hint: "৪–৮টা" },
  { key: "night", label: "রাত", hint: "৮–৬টা" },
];
// সংখ্যা দেখে টিপস — কী করলে বাড়বে, আর কোথায়
const TIPS = {
  noShow: { text: "শেষ ৩০ দিনে গ্রাহক \"আসেননি\" জানিয়েছেন — score কমেছে। কথা দিলে অবশ্যই যাবেন, না পারলে আগে ফোন করে জানান।", href: "/mistri/plan" },
  share: { text: "এখনো কেউ প্রোফাইল দেখেননি — link আর QR ফেসবুকে, WhatsApp এ আর ভিজিটিং কার্ডে দিন।", href: "/mistri/share" },
  photos: { text: "অনেকে দেখছেন কিন্তু নম্বর কম নিচ্ছেন — আগের কাজের অন্তত ৩টা ছবি দিন।", href: "/mistri/photos" },
  verify: { text: "অনেকে দেখছেন কিন্তু নম্বর কম নিচ্ছেন — কাগজ যাচাই করালে ✓ চিহ্নে ভরসা বাড়ে।", href: "/mistri/verification" },
  area: { text: "এই সময়ে এলাকায় কোনো পোস্টের নোটিশ পাননি — আরও এলাকা বা কাজের ধরন যোগ করুন।", href: "/mistri/profile" },
  respondMore: { text: "এলাকার বেশিরভাগ পোস্টে সাড়া দেননি — প্রতিটা সাড়া একটা কাজের সুযোগ।", href: "/mistri/jobs" },
  respondFast: { text: "পোস্টের ২ ঘণ্টার মধ্যে সাড়া দিন — দ্রুত দিলে score বাড়ে আর \"দ্রুত সাড়া\" চিহ্ন পান।", href: "/mistri/jobs" },
  betterResponses: { text: "অনেক সাড়া দিয়েও গ্রাহক যোগাযোগ করেননি — সাড়ায় একই কাজের ছবি আর ছোট নোট দিন।", href: "/mistri/jobs" },
  askHire: { text: "যোগাযোগ হয়েছে কিন্তু \"কাজ পেয়েছি\" নেই — কাজ পেলে গ্রাহককে \"কাজ দিয়েছি\" চাপতে বলুন।", href: "/mistri/responses" },
};

// আগের সময়ের সাথে — আগে ০ হলে শুধু "নতুন"
const trendOf = (now, before) => {
  if (!before) return now > 0 ? { label: "নতুন", isUp: true } : null;
  const change = Math.round(((now - before) / before) * 100);
  return { label: `${change > 0 ? "+" : ""}${toBanglaNumber(change)}%`, isUp: change >= 0 };
};
const percent = (part, whole) => (whole ? `${toBanglaNumber(Math.round((part / whole) * 100))}%` : "—");

const Kpi = ({ label, value, before, shown }) => {
  const trend = trendOf(value, before);
  return (
    <span data-insight-kpi={label} className="flex min-w-0 flex-col gap-1 rounded-xl border border-sidebar-foreground/15 bg-sidebar-foreground/8 px-3 py-2.5">
      <span className="truncate text-xs font-semibold text-sidebar-foreground/70">{label}</span>
      <span className="flex items-end gap-1.5">
        <span className="text-2xl leading-none font-bold text-sidebar-foreground tabular-nums">{shown ?? toBanglaNumber(value)}</span>
        {trend && (
          <span className={cn("mb-0.5 inline-flex items-center rounded px-1 text-[11px] font-bold", trend.isUp ? "bg-sidebar-accent/20 text-sidebar-accent" : "bg-danger/25 text-white")}>
            {trend.isUp ? <ArrowUpRight className="h-3 w-3" aria-hidden="true" /> : <ArrowDownRight className="h-3 w-3" aria-hidden="true" />}
            {trend.label}
          </span>
        )}
      </span>
      <span className="truncate text-[11px] text-sidebar-foreground/60">আগে {toBanglaNumber(before)}</span>
    </span>
  );
};

// funnel — ধাপে ধাপে কতজন এগোল, প্রতিটা ধাপের % আগের ধাপ থেকে
const Funnel = ({ title, steps }) => {
  const top = Math.max(1, steps[0].value);
  return (
    <section data-insight-funnel={title} className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card @xl:p-5">
      <h2 className="text-base font-bold">{title}</h2>
      <ol className="flex flex-col gap-2.5">
        {steps.map((step, index) => (
          <li key={step.label} className="flex flex-col gap-1">
            <span className="flex items-baseline justify-between gap-2 text-sm">
              <span className="font-medium">{step.label}</span>
              <span className="shrink-0 tabular-nums">
                <span className="font-bold">{toBanglaNumber(step.value)}</span>
                {index > 0 && <span className="ml-1.5 text-xs text-muted">আগের ধাপের {percent(step.value, steps[index - 1].value)}</span>}
              </span>
            </span>
            <span className="block h-2.5 overflow-hidden rounded-full bg-chart-track/50" aria-hidden="true">
              <span className="block h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${Math.max(step.value > 0 ? 3 : 0, (step.value / top) * 100)}%`, opacity: 1 - index * 0.15 }} />
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
};

const SectionHead = ({ icon: Icon, title, text }) => (
  <div>
    <h2 className="flex items-center gap-2 text-base font-bold">
      <Icon className="h-4.5 w-4.5 text-primary" aria-hidden="true" />
      {title}
    </h2>
    {text && <p className="text-sm text-muted">{text}</p>}
  </div>
);

// চাহিদা — বার × কখন পোস্ট আসে; একই রঙ, গাঢ় মানে বেশি, প্রতিটা ঘরে সংখ্যা
const DemandGrid = ({ demand }) => {
  const max = Math.max(1, ...demand.grid.flatMap((parts) => PARTS.map(({ key }) => parts[key])));
  if (!demand.total) return <p className="rounded-lg bg-background px-3 py-4 text-center text-sm text-muted">শেষ {toBanglaNumber(demand.days)} দিনে এলাকায় কোনো পোস্টের নোটিশ আসেনি।</p>;
  return (
    <div className="flex flex-col gap-3">
      {demand.top && (
        <p data-demand-top className="rounded-lg bg-primary-soft/70 px-3 py-2 text-sm font-semibold text-primary">
          সবচেয়ে বেশি পোস্ট আসে: {WEEKDAYS_LONG[demand.top.weekday]} {PARTS.find(({ key }) => key === demand.top.part)?.label}
        </p>
      )}
      <div className="overflow-x-auto">
        <table data-demand-grid className="w-full min-w-xs border-separate border-spacing-1 text-center text-xs">
          <thead>
            <tr>
              <th className="w-16" />
              {WEEKDAYS.map((day) => (
                <th key={day} scope="col" className="font-semibold text-muted">
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PARTS.map(({ key, label, hint }) => (
              <tr key={key}>
                <th scope="row" className="pr-1 text-left font-semibold whitespace-nowrap text-muted">
                  {label}
                  <span className="block text-[10px] font-normal">{hint}</span>
                </th>
                {demand.grid.map((parts, weekday) => {
                  const count = parts[key];
                  const level = count / max;
                  return (
                    <td key={weekday} data-demand-cell={`${weekday}-${key}`} className={cn("h-9 rounded-md font-bold tabular-nums", count ? (level > 0.6 ? "text-primary-foreground" : "text-primary") : "text-muted")} style={{ backgroundColor: count ? `color-mix(in oklab, var(--color-primary) ${Math.round(15 + level * 75)}%, transparent)` : "var(--color-background)" }}>
                      {count ? toBanglaNumber(count) : "–"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted">শেষ {toBanglaNumber(demand.days)} দিনে যত পোস্টের নোটিশ পেয়েছেন, কোন বারে আর কখন এসেছে। গাঢ় ঘরের সময়ে ফোন হাতে রাখুন — দ্রুত সাড়া দিলে নম্বর বাড়ে।</p>
    </div>
  );
};

// হিসাব — ৭ / ৩০ / ৯০ দিন; উপরে ৫টা সংখ্যা, টিপস, chart, কাজের ধরন ধরে, চাহিদা, নম্বর কোথা থেকে, দুটো funnel (গাড়ির হিসাবের মতো)
const MistriInsightsPage = () => {
  const [days, setDays] = useState(30);
  const { data, isFetching } = useGetMistriInsightsQuery(days, { refetchOnMountOrArgChange: 60 });
  const insights = data?.data;
  const hireRate = (row) => (row.responses ? `${toBanglaNumber(row.hired)} (${percent(row.hired, row.responses)})` : toBanglaNumber(row.hired));

  return (
    <div data-insights className="@container flex flex-col gap-4">
      <section className="relative isolate overflow-hidden rounded-2xl bg-linear-to-br from-sidebar via-sidebar to-sidebar-end p-4 shadow-card @xl:p-5">
        <div className="absolute -top-16 -right-10 -z-10 h-48 w-48 rounded-full bg-sidebar-accent/15 blur-3xl" aria-hidden="true" />
        <div className="flex flex-col gap-3 @2xl:flex-row @2xl:items-center @2xl:justify-between">
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-sidebar-foreground @xl:text-2xl">হিসাব</h1>
            <p className="mt-0.5 text-sm text-sidebar-foreground/75">গ্রাহক কীভাবে আপনাকে খুঁজে পান, আর সাড়া থেকে কতটা কাজ হয়। একই ফোন একদিনে একবার গোনা হয়।</p>
          </div>
          <div role="group" aria-label="সময়" className="flex shrink-0 rounded-lg border border-sidebar-foreground/20 bg-sidebar-foreground/8 p-0.5">
            {PERIODS.map((value) => (
              <button key={value} type="button" aria-pressed={days === value} data-insight-period={value} onClick={() => setDays(value)} className={cn("min-h-9 rounded-md px-3 text-sm font-semibold transition-colors", days === value ? "bg-sidebar-accent text-sidebar" : "text-sidebar-foreground/80 hover:text-sidebar-foreground")}>
                {toBanglaNumber(value)} দিন
              </button>
            ))}
          </div>
        </div>
        {insights ? (
          <div data-insight-kpis className={cn("mt-4 grid grid-cols-2 gap-2 @2xl:grid-cols-5", isFetching && "opacity-70")}>
            <Kpi label="প্রোফাইল দেখা" value={insights.current.views} before={insights.previous.views} />
            <Kpi label="নম্বর দেখা" value={insights.current.reveals} before={insights.previous.reveals} />
            <Kpi label="ফোন + WhatsApp" value={insights.current.contacts} before={insights.previous.contacts} />
            <Kpi label="&quot;আমি পারব&quot;" value={insights.current.responses} before={insights.previous.responses} />
            <Kpi label="কাজ পেয়েছেন" value={insights.current.hired} before={insights.previous.hired} shown={hireRate(insights.current)} />
          </div>
        ) : (
          <Skeleton className="mt-4 h-20 w-full opacity-30" />
        )}
      </section>

      {!insights ? (
        <Skeleton className="h-72 w-full" />
      ) : (
        <>
          {insights.tips.length > 0 && (
            <section data-insight-tips className="flex flex-col gap-2 rounded-2xl border border-warning/30 bg-linear-to-br from-warning-soft/60 to-surface p-4 shadow-card">
              <h2 className="flex items-center gap-2 text-base font-bold">
                <Lightbulb className="h-4.5 w-4.5 text-warning-foreground" aria-hidden="true" />
                কী করলে বাড়বে
              </h2>
              {insights.tips.map((key) => (
                <Link key={key} href={TIPS[key].href} data-insight-tip={key} className="flex items-start gap-3 rounded-lg border border-border bg-surface px-3 py-2.5 text-sm transition-colors hover:border-primary/50">
                  <span className="min-w-0 flex-1">{TIPS[key].text}</span>
                  <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                </Link>
              ))}
            </section>
          )}

          <section className="rounded-2xl border border-border bg-surface p-4 shadow-card @xl:p-5">
            <h2 className="mb-3 text-base font-bold">{days > 30 ? "সপ্তাহ" : "দিন"} ধরে</h2>
            <InsightsChart key={days} series={insights.series} metrics={METRICS} days={days} lang="bn" />
          </section>

          {/* কাজের ধরন ধরে — কোন কাজের চাহিদা বেশি */}
          <section data-by-work className="flex flex-col gap-3 rounded-2xl border border-border bg-linear-to-br from-surface to-primary-soft/40 p-4 shadow-card @xl:p-5">
            <SectionHead icon={Layers} title="কাজের ধরন ধরে" text={`এই ${toBanglaNumber(days)} দিনে — এলাকায় পোস্ট, আপনার সাড়া, যোগাযোগ আর কাজ`} />
            {insights.byWorkType.length === 0 ? (
              <p className="rounded-lg bg-background px-3 py-4 text-center text-sm text-muted">এখনো কোনো হিসাব নেই।</p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-border bg-surface">
                <table className="w-full min-w-md text-left text-sm">
                  <thead className="bg-background text-xs text-muted">
                    <tr>
                      <th className="px-3 py-2 font-semibold">কাজ</th>
                      <th className="px-3 py-2 text-right font-semibold">এলাকায় পোস্ট</th>
                      <th className="px-3 py-2 text-right font-semibold">সাড়া</th>
                      <th className="px-3 py-2 text-right font-semibold">যোগাযোগ</th>
                      <th className="px-3 py-2 text-right font-semibold">কাজ পেয়েছেন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {insights.byWorkType.map((row) => (
                      <tr key={row.id} data-work-row={row.name}>
                        <th scope="row" className="px-3 py-2 font-semibold">
                          {row.name}
                        </th>
                        <td className="px-3 py-2 text-right tabular-nums">{toBanglaNumber(row.posts)}</td>
                        <td className="px-3 py-2 text-right tabular-nums">{toBanglaNumber(row.responses)}</td>
                        <td className="px-3 py-2 text-right tabular-nums">{toBanglaNumber(row.contacted)}</td>
                        <td className={cn("px-3 py-2 text-right font-bold tabular-nums", row.hired && "text-success-foreground")}>{toBanglaNumber(row.hired)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <div className="grid grid-cols-1 gap-4 @4xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <section data-demand className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card @xl:p-5">
              <SectionHead icon={CalendarRange} title="কবে চাহিদা বেশি" />
              <DemandGrid demand={insights.demand} />
            </section>
            <section data-call-sources className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card @xl:p-5">
              <SectionHead icon={PhoneCall} title="নম্বর কোথা থেকে" text="গ্রাহক কোন পাতা থেকে নম্বর নিয়েছেন।" />
              <SourceBars sources={insights.sources} lang="bn" keys={["profile", "search"]} />
            </section>
          </div>

          <div className="grid grid-cols-1 gap-4 @3xl:grid-cols-2">
            <Funnel
              title="খোঁজা থেকে"
              steps={[
                { label: "প্রোফাইল দেখা", value: insights.funnels.search.views },
                { label: "নম্বর দেখা", value: insights.funnels.search.reveals },
                { label: "ফোন + WhatsApp", value: insights.funnels.search.contacts },
              ]}
            />
            <Funnel
              title="পোস্ট থেকে"
              steps={[
                { label: "এলাকায় পোস্ট (নোটিশ)", value: insights.funnels.posts.notified },
                { label: "\"আমি পারব\" দিয়েছেন", value: insights.funnels.posts.responses },
                { label: "গ্রাহক যোগাযোগ করেছেন", value: insights.funnels.posts.contacted },
                { label: "কাজ পেয়েছেন", value: insights.funnels.posts.hired },
              ]}
            />
          </div>
        </>
      )}
    </div>
  );
};

// Free package এ বন্ধ
const LockedInsights = () => (
  <ProLock feature="হিসাব" description="কে প্রোফাইল দেখেছেন, কতজন ফোন করেছেন, কোন কাজে আর কোন সময়ে বেশি পোস্ট আসে — সব দেখুন।">
    <MistriInsightsPage />
  </ProLock>
);

export default LockedInsights;
