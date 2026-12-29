"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, CalendarRange, Lightbulb, PhoneCall, Truck, Wallet } from "lucide-react";
import InsightsChart from "@/components/engineer/InsightsChart";
import SourceBars from "@/components/engineer/SourceBars";
import ProLock from "@/components/billing/ProLock";
import Skeleton from "@/components/ui/Skeleton";
import { BOOKING_KINDS, BOOKING_SLOTS, labelOf } from "@/lib/bookingOptions";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/formatMoney";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useGetVehicleInsightsQuery } from "@/redux/features/vehicle/vehicleApi";

const PERIODS = [7, 30, 90];
const METRICS = [
  { key: "views", label: "প্রোফাইল দেখা", short: "দেখা", unit: "বার দেখা" },
  { key: "reveals", label: "নম্বর দেখা", short: "নম্বর", unit: "বার নম্বর দেখা" },
  { key: "contacts", label: "ফোন + WhatsApp", short: "ফোন", unit: "বার চাপা" },
];
const WEEKDAYS = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র", "শনি"];
const WEEKDAYS_LONG = ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"];
const SLOTS = ["morning", "noon", "afternoon"];
// সংখ্যা দেখে টিপস — কী করলে বাড়বে, আর কোথায়
const TIPS = {
  noCancel: { text: "শেষ ৩০ দিনে বাছা হওয়ার পরে বাতিল আছে — score কমেছে। পারবেন না জানলে দাম দেবেন না।", href: "/vehicle/plan" },
  share: { text: "এখনো কেউ প্রোফাইল দেখেননি — link আর QR ফেসবুকে, WhatsApp এ আর ভিজিটিং কার্ডে দিন।", href: "/vehicle/share" },
  photos: { text: "অনেকে দেখছেন কিন্তু নম্বর কম নিচ্ছেন — আগের কাজের অন্তত ৩টা ছবি দিন।", href: "/vehicle/photos" },
  verify: { text: "অনেকে দেখছেন কিন্তু নম্বর কম নিচ্ছেন — কাগজ যাচাই করালে ✓ চিহ্নে ভরসা বাড়ে।", href: "/vehicle/verification" },
  area: { text: "এই সময়ে এলাকায় কোনো অনুরোধের নোটিশ পাননি — গ্যারেজ, কত দূর যান আর গন্তব্য বাড়ান।", href: "/vehicle/profile?tab=area" },
  bidMore: { text: "এলাকার বেশিরভাগ অনুরোধে দাম দেননি — প্রতিটা দাম একটা কাজের সুযোগ।", href: "/vehicle/requests" },
  bidFast: { text: "নোটিশের ২ ঘণ্টার মধ্যে দাম দিন — দ্রুত দিলে score বাড়ে আর \"দ্রুত দাম\" চিহ্ন পান।", href: "/vehicle/requests" },
  betterBids: { text: "অনেক দাম দিয়েও কাজ পাননি — \"কেন এই দাম\" এর হিসাব আর নোট পরিষ্কার করে লিখুন।", href: "/vehicle/requests" },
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

// চাহিদা — বার × সময়; একই রঙ, গাঢ় মানে বেশি, প্রতিটা ঘরে সংখ্যা (রঙ ছাড়াও পড়া যায়)
const DemandGrid = ({ demand }) => {
  const max = Math.max(1, ...demand.grid.flatMap((slots) => SLOTS.map((slot) => slots[slot])));
  if (!demand.total) return <p className="rounded-lg bg-background px-3 py-4 text-center text-sm text-muted">শেষ {toBanglaNumber(demand.days)} দিনে এলাকায় কোনো অনুরোধের নোটিশ আসেনি।</p>;
  return (
    <div className="flex flex-col gap-3">
      {demand.top && (
        <p data-demand-top className="rounded-lg bg-primary-soft/70 px-3 py-2 text-sm font-semibold text-primary">
          সবচেয়ে বেশি চাহিদা: {WEEKDAYS_LONG[demand.top.weekday]} {labelOf(BOOKING_SLOTS, demand.top.slot)}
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
            {SLOTS.map((slot) => (
              <tr key={slot}>
                <th scope="row" className="pr-1 text-left font-semibold whitespace-nowrap text-muted">
                  {labelOf(BOOKING_SLOTS, slot)}
                </th>
                {demand.grid.map((slots, weekday) => {
                  const count = slots[slot];
                  const level = count / max;
                  return (
                    <td key={weekday} data-demand-cell={`${weekday}-${slot}`} className={cn("h-9 rounded-md font-bold tabular-nums", count ? (level > 0.6 ? "text-primary-foreground" : "text-primary") : "text-muted")} style={{ backgroundColor: count ? `color-mix(in oklab, var(--color-primary) ${Math.round(15 + level * 75)}%, transparent)` : "var(--color-background)" }}>
                      {count ? toBanglaNumber(count) : "–"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted">শেষ {toBanglaNumber(demand.days)} দিনে যত অনুরোধের নোটিশ পেয়েছেন, কাজের দিন আর সময় ধরে। গাঢ় ঘর মানে বেশি চাহিদা — সেদিন গাড়ি খালি রাখুন।</p>
    </div>
  );
};

// হিসাব — ৭ / ৩০ / ৯০ দিন; উপরে ৫টা সংখ্যা, টিপস, chart, আয়, গাড়ি ধরে, চাহিদা, নম্বর কোথা থেকে, দুটো funnel (engineer এর Insights এর মতো, বাংলায়)
const VehicleInsightsPage = () => {
  const [days, setDays] = useState(30);
  const { data, isFetching } = useGetVehicleInsightsQuery(days, { refetchOnMountOrArgChange: 60 });
  const insights = data?.data;
  const winRate = (row) => (row.bids ? `${toBanglaNumber(row.won)} (${percent(row.won, row.bids)})` : toBanglaNumber(row.won));

  return (
    <div data-insights className="@container flex flex-col gap-4">
      <section className="relative isolate overflow-hidden rounded-2xl bg-linear-to-br from-sidebar via-sidebar to-sidebar-end p-4 shadow-card @xl:p-5">
        <div className="absolute -top-16 -right-10 -z-10 h-48 w-48 rounded-full bg-sidebar-accent/15 blur-3xl" aria-hidden="true" />
        <div className="flex flex-col gap-3 @2xl:flex-row @2xl:items-center @2xl:justify-between">
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-sidebar-foreground @xl:text-2xl">হিসাব</h1>
            <p className="mt-0.5 text-sm text-sidebar-foreground/75">গ্রাহক কীভাবে আপনাকে খুঁজে পান, আর দাম থেকে কতটা কাজ হয়। একই ফোন একদিনে একবার গোনা হয়।</p>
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
            <Kpi label="দাম দিয়েছেন" value={insights.current.bids} before={insights.previous.bids} />
            <Kpi label="কাজ পেয়েছেন" value={insights.current.won} before={insights.previous.won} shown={winRate(insights.current)} />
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

          {/* আয় আর (কোম্পানির) গাড়ি ধরে */}
          <div className="grid grid-cols-1 gap-4 @4xl:grid-cols-2">
            <section data-earnings className="flex flex-col gap-3 rounded-2xl border border-border bg-linear-to-br from-surface to-primary-soft/40 p-4 shadow-card @xl:p-5">
              <SectionHead icon={Wallet} title="আয়ের হিসাব" text={`এই ${toBanglaNumber(days)} দিনে শেষ হওয়া কাজ`} />
              <dl className="grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-border bg-surface p-3">
                  <dt className="text-xs text-muted">মোট</dt>
                  <dd data-earnings-total className="mt-0.5 flex flex-wrap items-baseline gap-1.5 text-xl font-bold tabular-nums">
                    {toBanglaNumber(formatMoney(insights.earnings.total))}
                    {trendOf(insights.earnings.total, insights.earnings.previousTotal) && <span className={cn("text-xs font-bold", trendOf(insights.earnings.total, insights.earnings.previousTotal).isUp ? "text-success-foreground" : "text-danger")}>{trendOf(insights.earnings.total, insights.earnings.previousTotal).label}</span>}
                  </dd>
                </div>
                <div className="rounded-xl border border-border bg-surface p-3">
                  <dt className="text-xs text-muted">ট্রিপ · গড়</dt>
                  <dd className="mt-0.5 text-xl font-bold tabular-nums">
                    {toBanglaNumber(insights.earnings.trips)}
                    <span className="text-sm font-semibold text-muted"> · {toBanglaNumber(formatMoney(insights.earnings.average))}</span>
                  </dd>
                </div>
              </dl>
              {insights.earnings.byKind.length > 0 ? (
                <ul data-earnings-kinds className="flex flex-col divide-y divide-border rounded-xl border border-border bg-surface">
                  {insights.earnings.byKind.map((row) => (
                    <li key={row.kind} className="flex items-center justify-between gap-2 px-3 py-2 text-sm">
                      <span className="font-medium">{labelOf(BOOKING_KINDS, row.kind)}</span>
                      <span className="text-muted tabular-nums">
                        {toBanglaNumber(row.trips)}টা · <span className="font-bold text-foreground">{toBanglaNumber(formatMoney(row.amount))}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="rounded-lg bg-background px-3 py-4 text-center text-sm text-muted">এই সময়ে কোনো কাজ শেষ হয়নি।</p>
              )}
              <p className="text-xs text-muted">আপনার দেওয়া দাম থেকে হিসাব — Grihox টাকা নেয় না।</p>
            </section>

            {insights.byVehicle ? (
              <section data-by-vehicle className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card @xl:p-5">
                <SectionHead icon={Truck} title="গাড়ি ধরে" text="কোন গাড়ি কয়টা কাজ করেছে — কোনটা বসে থাকছে দেখুন" />
                {insights.byVehicle.rows.length === 0 ? (
                  <p className="rounded-lg bg-background px-3 py-4 text-center text-sm text-muted">কোনো চালু গাড়ি নেই।</p>
                ) : (
                  <ul className="flex flex-col gap-2">
                    {insights.byVehicle.rows.map((row) => (
                      <li key={row.id} data-vehicle-row={row.trips} className="flex items-center gap-3 rounded-xl border border-border bg-background/60 px-3 py-2">
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold">{row.typeName}</span>
                          <span className="block truncate text-xs text-muted">{row.driverName || "চালকের নাম নেই"}</span>
                        </span>
                        <span className={cn("shrink-0 rounded-md px-2 py-0.5 text-xs font-bold tabular-nums", row.trips ? "bg-success-soft text-success-foreground" : "bg-warning-soft text-warning-foreground")}>{row.trips ? `${toBanglaNumber(row.trips)}টা · ${toBanglaNumber(formatMoney(row.amount))}` : "কোনো কাজ নেই"}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {insights.byVehicle.unassigned > 0 && <p className="text-xs text-muted">{toBanglaNumber(insights.byVehicle.unassigned)}টা কাজে গাড়ি বসানো ছিল না।</p>}
              </section>
            ) : (
              <section data-call-sources className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card @xl:p-5">
                <SectionHead icon={PhoneCall} title="নম্বর কোথা থেকে" text="গ্রাহক কোন পাতা থেকে নম্বর নিয়েছেন।" />
                <SourceBars sources={insights.sources} lang="bn" keys={["profile", "search"]} />
              </section>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 @4xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <section data-demand className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card @xl:p-5">
              <SectionHead icon={CalendarRange} title="কবে চাহিদা বেশি" />
              <DemandGrid demand={insights.demand} />
            </section>
            {insights.byVehicle && (
              <section data-call-sources className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card @xl:p-5">
                <SectionHead icon={PhoneCall} title="নম্বর কোথা থেকে" text="গ্রাহক কোন পাতা থেকে নম্বর নিয়েছেন।" />
                <SourceBars sources={insights.sources} lang="bn" keys={["profile", "search"]} />
              </section>
            )}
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
              title="বিড থেকে"
              steps={[
                { label: "এলাকায় অনুরোধ (নোটিশ)", value: insights.funnels.bids.notified },
                { label: "দাম দিয়েছেন", value: insights.funnels.bids.bids },
                { label: "বাছা হয়েছেন", value: insights.funnels.bids.won },
                { label: "কাজ শেষ", value: insights.funnels.bids.done },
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
  <ProLock feature="হিসাব" description="কে প্রোফাইল দেখেছেন, কতজন ফোন করেছেন, কোন দিনে কোন সময়ে বেশি অনুরোধ আসে — সব দেখুন।">
    <VehicleInsightsPage />
  </ProLock>
);

export default LockedInsights;
