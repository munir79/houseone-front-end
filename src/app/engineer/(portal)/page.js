"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight, ArrowUpRight, BadgeCheck, Clock, ExternalLink, Eye, FileText, FolderKanban, Hand, ImageIcon, Inbox, MapPin, PhoneCall, Plus, Rocket, Share2, Sparkles, Users } from "lucide-react";
import BusyToggle from "@/components/provider/BusyToggle";
import Card from "@/components/ui/Card";
import Skeleton from "@/components/ui/Skeleton";
import { BUILD_NEEDS, MAX_RESPONSES, labelOfEn } from "@/lib/buildOptions";
import { cn } from "@/lib/cn";
import { PLAN_NAMES_EN, areaTextEn, engineerPath, typesTextEn } from "@/lib/engineerOptions";
import { SCORE_TEXT, tipText } from "@/lib/engineerScore";
import ScoreRing from "@/components/engineer/ScoreRing";
import { useGetEngineerDashboardQuery, useGetMyEngineerProfileQuery } from "@/redux/features/engineer/engineerApi";

// বাংলাদেশের সময় ধরে — সকাল, দুপুর, সন্ধ্যা
const greetingOf = (now = new Date()) => {
  const hour = (now.getUTCHours() + 6) % 24;
  if (hour >= 4 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 17) return "Good afternoon";
  return "Good evening";
};

// আগের ৩০ দিনের তুলনায় — আগে কিছু না থাকলে শুধু "New"
const trendOf = (current, previous) => {
  if (!previous) return current > 0 ? { label: "New", isUp: true } : null;
  const change = Math.round(((current - previous) / previous) * 100);
  return { label: `${change > 0 ? "+" : ""}${change}%`, isUp: change >= 0 };
};

const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

// উপরের সবুজ অংশের সংখ্যা — চাপলে সেই পাতায়
const Kpi = ({ href, icon: Icon, label, value, hint, trend, dot }) => (
  <Link href={href} data-kpi={label} className="group flex min-w-0 flex-col gap-2 rounded-2xl border border-sidebar-foreground/15 bg-sidebar-foreground/8 p-3.5 backdrop-blur-sm transition-colors hover:bg-sidebar-foreground/14 sm:p-4">
    <span className="flex items-center justify-between gap-2">
      <span className="flex min-w-0 items-center gap-1.5 text-[11px] leading-tight font-semibold tracking-wide text-sidebar-foreground/75 uppercase sm:gap-2 sm:text-xs">
        <Icon className="h-4 w-4 shrink-0 text-sidebar-accent" aria-hidden="true" />
        <span>{label}</span>
      </span>
      {dot && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-danger ring-2 ring-sidebar" aria-hidden="true" />}
    </span>
    <span className="flex items-end gap-2">
      <span className="text-3xl leading-none font-bold text-sidebar-foreground tabular-nums">{value}</span>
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

// নতুন lead — কী, কোথায়, কেন মিলেছে, কতদিন বাকি
const LeadRow = ({ lead }) => (
  <li>
    <Link href={`/engineer/posts/${lead.code}`} data-dash-lead={lead.code} className="group flex flex-col gap-2 rounded-xl border border-border bg-background/60 p-3 transition-colors hover:border-primary/50 hover:bg-primary-soft/40 @lg:flex-row @lg:items-center @lg:gap-4">
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-semibold wrap-break-word">{labelOfEn(BUILD_NEEDS, lead.need)}</span>
          {lead.isNew && <span className="rounded-md bg-danger px-1.5 py-0.5 text-[11px] font-bold text-white">NEW</span>}
        </span>
        <span className="mt-0.5 flex items-center gap-1 text-sm text-muted">
          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {lead.areaName}, {lead.district}
            {lead.floors ? ` · ${plural(lead.floors, "floor")}` : ""}
          </span>
        </span>
        <span className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs">
          {lead.matches.map((match) => (
            <span key={match} className="rounded-md bg-primary-soft px-2 py-0.5 font-semibold text-primary">
              {match}
            </span>
          ))}
          <span className="flex items-center gap-1 text-muted">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {lead.daysLeft === 0 ? "Closes today" : `${plural(lead.daysLeft, "day")} left`}
          </span>
          <span className="text-muted">{lead.responseCount}/{MAX_RESPONSES} responded</span>
        </span>
      </span>
      <span className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors group-hover:bg-primary-hover">
        <Hand className="h-4 w-4" aria-hidden="true" />
        Respond
      </span>
    </Link>
  </li>
);

// নতুন account — কোনো প্রকল্প নেই; lead এর জায়গায় শুরু করার তিন ধাপ
const GET_STARTED = [
  { icon: FolderKanban, title: "Add your first project", text: "Photos and the story of a finished job — clients choose by this.", href: "/engineer/projects?add=1" },
  { icon: ImageIcon, title: "Add a photo or logo", text: "Profiles with a photo get far more calls.", href: "/engineer/profile" },
  { icon: Share2, title: "Share your profile link", text: "Post it on Facebook or print the QR on your card.", href: "/engineer/share" },
];

const DashboardSkeleton = () => (
  <>
    <Skeleton className="h-64 w-full rounded-3xl" />
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
      <Skeleton className="h-72 w-full" />
      <Skeleton className="h-72 w-full" />
    </div>
  </>
);

// ইঞ্জিনিয়ার ও নির্মাণের ড্যাশবোর্ড — উপরে সবুজ অংশে শুভেচ্ছা আর ৪টা সংখ্যা; বাঁয়ে নতুন lead আর কাজ নিচ্ছি কিনা, ডানে খোঁজার নম্বর আর portfolio
const EngineerDashboardPage = () => {
  const { data: mine } = useGetMyEngineerProfileQuery();
  const { data, isLoading } = useGetEngineerDashboardQuery(undefined, { refetchOnMountOrArgChange: 30, pollingInterval: 300000 });
  const profile = mine?.data;
  const dash = data?.data;
  if (!profile || isLoading || !dash) return <DashboardSkeleton />;

  const { stats, strength, portfolio } = dash;
  const contacts = stats.current.calls + stats.current.whatsapps;
  const isNewAccount = portfolio.count === 0;

  // পাশের menu জায়গা নেয় — তাই পর্দার মাপ নয়, এই অংশের নিজের চওড়া ধরে সাজানো (@container)
  return (
    <div data-dash className="@container flex flex-col gap-4">
      {profile.isHidden && (
        <div data-under-review role="alert" className="flex items-start gap-3 rounded-2xl border border-warning bg-warning-soft p-4 text-warning-foreground">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <p className="text-sm">{profile.hiddenReason === "suspended" ? "Your profile has been suspended." : "A few people reported your profile — it stays out of search until Grihox finishes checking."}</p>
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
              {profile.isVerified && <BadgeCheck className="h-6 w-6 text-sidebar-accent" aria-label="Verified" />}
            </h1>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-sidebar-foreground/75">
              <span>{typesTextEn(profile.types)}</span>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                {areaTextEn(profile)}
              </span>
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 @xl:flex @xl:shrink-0">
            <Link href="/engineer/projects?add=1" data-dash-add className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg bg-sidebar-accent px-4 text-sm font-semibold text-sidebar transition-opacity hover:opacity-90">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add project
            </Link>
            <a href={engineerPath(profile)} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-sidebar-foreground/25 px-4 text-sm font-semibold text-sidebar-foreground transition-colors hover:bg-sidebar-foreground/10">
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              <span className="@sm:hidden">Preview</span>
              <span className="hidden @sm:inline">View as client</span>
            </a>
          </div>
        </div>

        <div data-dash-kpis className="mt-5 grid grid-cols-2 gap-2.5 @md:gap-3 @2xl:grid-cols-4">
          <Kpi href="/engineer/posts" icon={Inbox} label="New leads" value={dash.newLeads} hint={dash.openLeads ? `${dash.openLeads} open in your area` : "None open right now"} dot={dash.newLeads > 0} />
          <Kpi href="/engineer/responses" icon={Hand} label="Pending" value={dash.pending} hint="Waiting for the client" />
          <Kpi href="/engineer/stats" icon={Eye} label="Profile views" value={stats.current.views} hint="Last 30 days" trend={trendOf(stats.current.views, stats.previous.views)} />
          <Kpi href="/engineer/contacts" icon={PhoneCall} label="Contacts" value={contacts} hint={`${stats.current.reveals} viewed your number`} trend={trendOf(contacts, stats.previous.calls + stats.previous.whatsapps)} />
        </div>
      </section>

      <div className="grid grid-cols-1 items-start gap-4 @4xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* বাঁয়ে — নতুন lead (বা নতুন account হলে শুরু করার ধাপ), তার নিচে কাজ নিচ্ছি কিনা */}
        <div className="flex flex-col gap-4">
          {isNewAccount ? (
            <Card data-dash-start className="flex flex-col gap-4">
              <SectionTitle icon={Rocket} title="Get started" />
              <ol className="grid gap-3 @2xl:grid-cols-3">
                {GET_STARTED.map(({ icon: Icon, title, text, href }, index) => (
                  <li key={title}>
                    <Link href={href} className="flex h-full flex-col gap-2 rounded-xl border border-border bg-background/60 p-4 transition-colors hover:border-primary/50 hover:bg-primary-soft/40">
                      <span className="flex items-center justify-between">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                          <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                        </span>
                        <span className="text-xs font-bold text-muted">STEP {index + 1}</span>
                      </span>
                      <span className="font-semibold">{title}</span>
                      <span className="text-sm text-muted">{text}</span>
                    </Link>
                  </li>
                ))}
              </ol>
            </Card>
          ) : (
            <Card data-dash-leads className="flex flex-col gap-4">
              <SectionTitle icon={Inbox} title="Latest leads" href="/engineer/posts" linkLabel="View all" />
              {dash.leads.length > 0 ? (
                <ul className="flex flex-col gap-2.5">
                  {dash.leads.map((lead) => (
                    <LeadRow key={lead.code} lead={lead} />
                  ))}
                </ul>
              ) : (
                <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border bg-background/60 px-4 py-8 text-center">
                  <Inbox className="h-8 w-8 text-muted" aria-hidden="true" />
                  <p className="font-semibold">No new leads right now</p>
                  <p className="max-w-sm text-sm text-muted">Clients post projects every day. Keep your portfolio fresh and your work types and districts up to date.</p>
                </div>
              )}
            </Card>
          )}
          <div data-dash-availability>
            <BusyToggle isBusy={profile.isBusy} />
          </div>
        </div>

        {/* ডানে — খোঁজার নম্বর আর portfolio */}
        <div className="grid items-start gap-4 @xl:grid-cols-2 @4xl:grid-cols-1">
          <Card data-dash-strength className="flex flex-col gap-4 bg-linear-to-br from-surface to-primary-soft/60">
            <SectionTitle icon={Sparkles} title="Search ranking score" href="/engineer/plan" linkLabel="Rules" />
            <div className="flex items-center gap-4">
              <ScoreRing score={strength.score} />
              <div className="min-w-0 text-sm">
                {strength.proFirst && (
                  <p data-dash-pro className="mb-1 inline-flex items-center gap-1 rounded-md bg-sidebar px-2 py-0.5 text-xs font-bold text-sidebar-accent">
                    <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    PRO · FIRST IN SEARCH
                  </p>
                )}
                <p className={cn(strength.premium.reason === "full" ? "text-muted" : "font-medium text-warning-foreground")}>{SCORE_TEXT.en.premium[strength.premium.reason]}</p>
              </div>
            </div>
            {/* Free — Pro কিনলে কত হতো, আর খোঁজায় উপরে */}
            {strength.withPro !== null && (
              <div data-dash-upsell className="flex flex-col gap-1 rounded-lg border border-warning/30 bg-warning-soft/60 px-3 py-2.5 text-sm">
                <p className="font-semibold">With Pro your score becomes {strength.withPro}</p>
                <p className="text-muted">You would appear at the top of search and clients could call you directly.</p>
              </div>
            )}
            {strength.tips.length > 0 && (
              <ul className="flex flex-col gap-2">
                {strength.tips.map((tip) => (
                  <li key={tip.key}>
                    <Link href={tip.href} data-dash-tip={tip.key} className="flex items-center gap-3 rounded-lg border border-border bg-surface px-3 py-2.5 text-sm transition-colors hover:border-primary/50">
                      <span className="min-w-0 flex-1 font-medium">{tipText("en", tip)}</span>
                      <span className="shrink-0 rounded-md bg-success-soft px-1.5 py-0.5 text-xs font-bold text-success-foreground">+{tip.points}</span>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <details className="group text-sm">
              <summary className="cursor-pointer list-none font-semibold text-primary hover:underline">How is it calculated?</summary>
              <ul className="mt-3 flex flex-col gap-2.5">
                {strength.parts.map((part) => (
                  <li key={part.key} className="flex flex-col gap-1">
                    <span className="flex justify-between text-xs">
                      <span className="font-medium">
                        {SCORE_TEXT.en.parts[part.key]}
                        {part.key === "rating" && !strength.isRated && <span className="font-normal text-muted"> ({SCORE_TEXT.en.unrated})</span>}
                      </span>
                      <span className="text-muted tabular-nums">
                        {part.points}/{part.max}
                      </span>
                    </span>
                    <span className="h-1.5 overflow-hidden rounded-full bg-chart-track/60" aria-hidden="true">
                      <span className="block h-full rounded-full bg-primary" style={{ width: `${(part.points / part.max) * 100}%` }} />
                    </span>
                  </li>
                ))}
              </ul>
            </details>
          </Card>

          <Card data-dash-portfolio className="flex flex-col gap-4">
            <SectionTitle icon={FolderKanban} title="Portfolio" href="/engineer/projects" linkLabel="Manage" />
            <div className="grid grid-cols-3 gap-2">
              {[0, 1, 2].map((index) => {
                const item = portfolio.covers[index];
                return item?.cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={item.id} src={item.cover} alt={item.title} loading="lazy" className="aspect-4/3 w-full rounded-lg object-cover" />
                ) : (
                  <Link key={index} href="/engineer/projects?add=1" aria-label="Add project" className="flex aspect-4/3 items-center justify-center rounded-lg border border-dashed border-border bg-background text-muted transition-colors hover:border-primary hover:text-primary">
                    <Plus className="h-5 w-5" aria-hidden="true" />
                  </Link>
                );
              })}
            </div>
            <p className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-semibold tabular-nums">
                {portfolio.count}
                {portfolio.limit !== null ? ` / ${portfolio.limit}` : ""} projects
              </span>
              <span className="text-muted">
                Featured {portfolio.featured}/3 · {PLAN_NAMES_EN[portfolio.plan]} plan
              </span>
            </p>
            {/* company — দলের ছোট সারি */}
            {dash.team && (
              <Link href="/engineer/team" data-dash-team className="flex items-center gap-3 rounded-lg border border-border bg-background/60 px-3 py-2 text-sm transition-colors hover:border-primary/40">
                <span className="flex shrink-0 -space-x-2">
                  {dash.team.faces.length ? (
                    dash.team.faces.map((face) =>
                      face.thumb ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img key={face._id} src={face.thumb} alt={face.name} className="h-8 w-8 rounded-full border-2 border-surface object-cover" />
                      ) : (
                        <span key={face._id} className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-surface bg-primary-soft text-xs font-bold text-primary">
                          {face.name.slice(0, 1).toUpperCase()}
                        </span>
                      )
                    )
                  ) : (
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-soft text-primary">
                      <Users className="h-4 w-4" aria-hidden="true" />
                    </span>
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{dash.team.count ? `Team of ${dash.team.count}` : "Add your team"}</span>
                  <span className="block text-xs text-muted">Shown on your public page</span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
              </Link>
            )}
            {/* Company profile PDF — Share & QR পাতায় */}
            {portfolio.count > 0 && (
              <Link href="/engineer/share" data-dash-brochure className="flex items-center gap-2 rounded-lg border border-primary/15 bg-primary-soft/60 px-3 py-2 text-sm font-semibold text-primary transition-colors hover:border-primary/40">
                <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="min-w-0 flex-1">Download your company brochure (PDF)</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
            )}
          </Card>

        </div>
      </div>
    </div>
  );
};

export default EngineerDashboardPage;
