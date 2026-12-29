"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Eye, FolderKanban, Lightbulb, PhoneCall } from "lucide-react";
import InsightsChart from "@/components/engineer/InsightsChart";
import SourceBars from "@/components/engineer/SourceBars";
import ProLock from "@/components/billing/ProLock";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { useGetEngineerInsightsQuery } from "@/redux/features/engineer/engineerApi";

const PERIODS = [7, 30, 90];
const METRICS = [
  { key: "views", label: "Profile views", short: "Views", unit: "views" },
  { key: "reveals", label: "Number views", short: "Numbers", unit: "number views" },
  { key: "contacts", label: "Calls + WhatsApp", short: "Calls", unit: "taps" },
];
// সংখ্যা দেখে টিপস — কী করলে বাড়বে, আর কোথায়
const TIPS = {
  share: { text: "Nobody viewed your profile yet — share your link and QR code on Facebook and your visiting card.", href: "/engineer/share" },
  photos: { text: "Projects with 5 or more clear photos get more number views. Add photos to your projects.", href: "/engineer/projects" },
  trust: { text: "Many people see your profile but few take your number — add photos, verified feedback and your credentials.", href: "/engineer/projects" },
  area: { text: "No leads came in your area — add more districts or work types to your profile.", href: "/engineer/profile" },
  respondMore: { text: "You respond to few of the leads in your area — every response is a chance to win work.", href: "/engineer/posts" },
  respondFast: { text: "Respond within 2 hours on average — fast responders rank higher and win more often.", href: "/engineer/posts" },
  betterResponses: { text: "You respond but have not been hired yet — write a short note and show 1–3 very similar projects.", href: "/engineer/posts" },
  // অনেকে দেখছেন, কম ফোন — প্রকল্পের নাম সহ
  viewedNoCalls: { text: (insights) => `"${insights.quietProject}" is viewed a lot but gets few calls — show the cost or ask the client for feedback.`, href: "/engineer/projects" },
};

// আগের সময়ের সাথে — আগে ০ হলে শুধু "New"
const trendOf = (now, before) => {
  if (!before) return now > 0 ? { label: "New", isUp: true } : null;
  const change = Math.round(((now - before) / before) * 100);
  return { label: `${change > 0 ? "+" : ""}${change}%`, isUp: change >= 0 };
};
const percent = (part, whole) => (whole ? `${Math.round((part / whole) * 100)}%` : "—");

const Kpi = ({ label, value, before }) => {
  const trend = trendOf(value, before);
  return (
    <span data-insight-kpi={label} className="flex min-w-0 flex-col gap-1 rounded-xl border border-sidebar-foreground/15 bg-sidebar-foreground/8 px-3 py-2.5">
      <span className="truncate text-[11px] font-semibold tracking-wide text-sidebar-foreground/70 uppercase">{label}</span>
      <span className="flex items-end gap-1.5">
        <span className="text-2xl leading-none font-bold text-sidebar-foreground tabular-nums">{value}</span>
        {trend && (
          <span className={cn("mb-0.5 inline-flex items-center rounded px-1 text-[11px] font-bold", trend.isUp ? "bg-sidebar-accent/20 text-sidebar-accent" : "bg-danger/25 text-white")}>
            {trend.isUp ? <ArrowUpRight className="h-3 w-3" aria-hidden="true" /> : <ArrowDownRight className="h-3 w-3" aria-hidden="true" />}
            {trend.label}
          </span>
        )}
      </span>
      <span className="truncate text-[11px] text-sidebar-foreground/60">previous {before}</span>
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
                <span className="font-bold">{step.value}</span>
                {index > 0 && <span className="ml-1.5 text-xs text-muted">{percent(step.value, steps[index - 1].value)} of previous step</span>}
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

// Insights — ৭ / ৩০ / ৯০ দিন; উপরে ৫টা সংখ্যা (আগের সময়ের সাথে), chart, দুটো funnel, টিপস
const EngineerInsightsPage = () => {
  const [days, setDays] = useState(30);
  const { data, isFetching } = useGetEngineerInsightsQuery(days, { refetchOnMountOrArgChange: 60 });
  const insights = data?.data;

  return (
    <div data-insights className="@container flex flex-col gap-4">
      <section className="relative isolate overflow-hidden rounded-2xl bg-linear-to-br from-sidebar via-sidebar to-sidebar-end p-4 shadow-card @xl:p-5">
        <div className="absolute -top-16 -right-10 -z-10 h-48 w-48 rounded-full bg-sidebar-accent/15 blur-3xl" aria-hidden="true" />
        <div className="flex flex-col gap-3 @2xl:flex-row @2xl:items-center @2xl:justify-between">
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-sidebar-foreground @xl:text-2xl">Insights</h1>
            <p className="mt-0.5 text-sm text-sidebar-foreground/75">How clients find you and how your responses turn into work. The same phone counts once a day.</p>
          </div>
          <div role="group" aria-label="Period" className="flex shrink-0 rounded-lg border border-sidebar-foreground/20 bg-sidebar-foreground/8 p-0.5">
            {PERIODS.map((value) => (
              <button key={value} type="button" aria-pressed={days === value} data-insight-period={value} onClick={() => setDays(value)} className={cn("min-h-9 rounded-md px-3 text-sm font-semibold transition-colors", days === value ? "bg-sidebar-accent text-sidebar" : "text-sidebar-foreground/80 hover:text-sidebar-foreground")}>
                {value} days
              </button>
            ))}
          </div>
        </div>
        {insights ? (
          <div data-insight-kpis className={cn("mt-4 grid grid-cols-2 gap-2 @2xl:grid-cols-5", isFetching && "opacity-70")}>
            <Kpi label="Profile views" value={insights.current.views} before={insights.previous.views} />
            <Kpi label="Number views" value={insights.current.reveals} before={insights.previous.reveals} />
            <Kpi label="Calls + WhatsApp" value={insights.current.contacts} before={insights.previous.contacts} />
            <Kpi label="Leads responded" value={insights.current.responded} before={insights.previous.responded} />
            <Kpi label="Hired" value={insights.current.hired} before={insights.previous.hired} />
          </div>
        ) : (
          <Skeleton className="mt-4 h-20 w-full bg-sidebar-foreground/10" />
        )}
      </section>

      {!insights ? (
        <Skeleton className="h-72 w-full" />
      ) : (
        <>
          {insights.tips.length > 0 && (
            <section data-insight-tips className="flex flex-col gap-2 rounded-2xl border border-warning/30 bg-linear-to-br from-warning-soft/60 to-surface p-4 shadow-card">
              <h2 className="flex items-center gap-2 text-base font-bold">
                <Lightbulb className="h-4.5 w-4.5 text-warning" aria-hidden="true" />
                What would help
              </h2>
              {insights.tips.map((key) => (
                <Link key={key} href={TIPS[key].href} data-insight-tip={key} className="flex items-start gap-3 rounded-lg border border-border bg-surface px-3 py-2.5 text-sm transition-colors hover:border-primary/50">
                  <span className="min-w-0 flex-1">{typeof TIPS[key].text === "function" ? TIPS[key].text(insights) : TIPS[key].text}</span>
                  <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                </Link>
              ))}
            </section>
          )}

          <section className={cn("rounded-2xl border border-border bg-surface p-4 shadow-card @xl:p-5", isFetching && "opacity-70")}>
            <h2 className="mb-3 text-base font-bold">By {days > 30 ? "week" : "day"}</h2>
            <InsightsChart key={days} series={insights.series} metrics={METRICS} days={days} />
          </section>

          {/* প্রকল্প ধরে — কোনটা দেখে মানুষ ফোন করেন; নম্বর কোথা থেকে */}
          <div className="grid grid-cols-1 gap-4 @4xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <section data-top-projects className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card @xl:p-5">
              <div>
                <h2 className="flex items-center gap-2 text-base font-bold">
                  <FolderKanban className="h-4.5 w-4.5 text-primary" aria-hidden="true" />
                  Top projects
                </h2>
                <p className="text-sm text-muted">Which of your projects people open — and how many then took your number.</p>
              </div>
              {insights.topProjects.length === 0 ? (
                <p className="rounded-lg bg-background px-3 py-4 text-center text-sm text-muted">No project page views yet in this period. Share your project links on Facebook and WhatsApp.</p>
              ) : (
                <ol className="flex flex-col divide-y divide-border">
                  {insights.topProjects.map((project, index) => (
                    <li key={project._id} data-top-project={project.title} className="flex items-center gap-3 py-2.5">
                      <span className="w-5 shrink-0 text-center text-sm font-bold text-muted tabular-nums">{index + 1}</span>
                      {project.cover ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={project.cover.replace("/upload/", "/upload/c_fill,w_120,h_90,g_auto,q_auto,f_auto/")} alt="" className="h-10 w-14 shrink-0 rounded-md object-cover" />
                      ) : (
                        <span className="h-10 w-14 shrink-0 rounded-md bg-primary-soft" />
                      )}
                      <Link href={`/engineer/projects?edit=${project._id}`} className="min-w-0 flex-1 truncate text-sm font-semibold hover:text-primary">
                        {project.title}
                      </Link>
                      <span className="flex shrink-0 items-center gap-3 text-xs text-muted tabular-nums">
                        <span className="flex items-center gap-1" title="Page views">
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span className="font-bold text-foreground">{project.views}</span>
                        </span>
                        <span className="flex items-center gap-1" title="Number views from this page">
                          <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                          <span className="font-bold text-foreground">{project.reveals}</span>
                        </span>
                        <span className={cn("hidden w-12 rounded px-1.5 py-0.5 text-center font-bold @md:inline-block", project.rate >= 10 ? "bg-success-soft text-success-foreground" : "bg-background")} title="Of viewers who took your number">
                          {project.rate}%
                        </span>
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </section>
            <section data-call-sources className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card @xl:p-5">
              <div>
                <h2 className="flex items-center gap-2 text-base font-bold">
                  <PhoneCall className="h-4.5 w-4.5 text-primary" aria-hidden="true" />
                  Where calls come from
                </h2>
                <p className="text-sm text-muted">The page people were on when they took your number.</p>
              </div>
              <SourceBars sources={insights.sources} />
            </section>
          </div>

          <div className="grid grid-cols-1 gap-4 @3xl:grid-cols-2">
            <Funnel
              title="From search"
              steps={[
                { label: "Profile views", value: insights.funnels.search.views },
                { label: "Number views", value: insights.funnels.search.reveals },
                { label: "Calls + WhatsApp", value: insights.funnels.search.contacts },
              ]}
            />
            <Funnel
              title="From leads"
              steps={[
                { label: "Leads in your area", value: insights.funnels.leads.inArea },
                { label: "You responded", value: insights.funnels.leads.responded },
                { label: "Client contacted you", value: insights.funnels.leads.contacted },
                { label: "Hired", value: insights.funnels.leads.hired },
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
  <ProLock feature="Insights" description="See who viewed your profile, how many called or messaged, and which projects bring clients.">
    <EngineerInsightsPage />
  </ProLock>
);

export default LockedInsights;
