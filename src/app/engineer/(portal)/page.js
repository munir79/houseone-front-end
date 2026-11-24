"use client";

import Link from "next/link";
import { AlertTriangle, BarChart3, Check, ChevronRight, ExternalLink, FolderKanban, Gauge, MapPin, Plus, Star } from "lucide-react";
import BusyToggle from "@/components/provider/BusyToggle";
import Card from "@/components/ui/Card";
import LinkButton from "@/components/ui/LinkButton";
import { cn } from "@/lib/cn";
import { PLAN_NAMES, areaText, engineerPath, typesText } from "@/lib/engineerOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useGetEngineerStatsQuery, useGetMyEngineerProfileQuery } from "@/redux/features/engineer/engineerApi";

// প্রোফাইল ভালো করার তালিকা — প্রকল্প আগে, কারণ মানুষ কাজ দেখেই বাছেন
const TODO = [
  { key: "project1", label: "প্রথম প্রকল্প যোগ করুন", hint: "ছবি আর কাজের গল্প — সবচেয়ে জরুরি", href: "/engineer/projects/new", done: (p) => p.projectCount > 0 },
  { key: "project3", label: "অন্তত ৩টা প্রকল্প", hint: "বেশি কাজ দেখালে বেশি ভরসা", href: "/engineer/projects/new", done: (p) => p.projectCount >= 3 },
  { key: "photo", label: "ছবি বা logo দিন", hint: "কার্ডে দেখায়", href: "/engineer/profile", done: (p) => Boolean(p.photo) },
  { key: "about", label: "নিজের সম্পর্কে লিখুন", hint: "কোন কাজে সবচেয়ে ভালো", href: "/engineer/profile", done: (p) => Boolean(p.about) },
  { key: "experience", label: "কত বছরের অভিজ্ঞতা", hint: "কার্ডে দেখায়", href: "/engineer/profile", done: (p) => p.experienceYears !== null },
  { key: "credentials", label: "যাচাইয়ের কাগজ দিন", hint: "IEB, IAB, RAJUK বা ট্রেড লাইসেন্স — গোপন থাকে", href: "/engineer/profile", done: (p) => Object.values(p.credentials ?? {}).some(Boolean) },
];

const StatCard = ({ icon: Icon, label, children, className }) => (
  <Card className={cn("flex min-w-0 flex-col gap-2", className)}>
    <span className="flex min-w-0 items-center gap-2 text-sm font-medium text-muted">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
        <Icon className="h-4.5 w-4.5" aria-hidden="true" />
      </span>
      {label}
    </span>
    {children}
  </Card>
);

// ইঞ্জিনিয়ার ও নির্মাণের ড্যাশবোর্ড — প্রকল্প, পূরণ, রেটিং, কতজন দেখেছেন, কী বাকি
const EngineerDashboardPage = () => {
  const { data } = useGetMyEngineerProfileQuery();
  const { data: statsData } = useGetEngineerStatsQuery(undefined, { refetchOnMountOrArgChange: 60 });
  const profile = data?.data;
  const totals = statsData?.data?.totals;
  if (!profile) return null;

  const todo = TODO.map((item) => ({ ...item, isDone: item.done(profile) }));
  const left = todo.filter(({ isDone }) => !isDone).length;

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold wrap-break-word">আসসালামু আলাইকুম, {profile.name}</h1>
          <p className="mt-1 text-sm text-muted wrap-break-word">{typesText(profile.types)}</p>
          <p className="mt-0.5 flex items-start gap-1 text-sm text-muted">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="min-w-0 wrap-break-word">{areaText(profile)}</span>
          </p>
        </div>
        <LinkButton href={engineerPath(profile)} variant="outline" target="_blank" className="w-full shrink-0 sm:w-fit">
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
          গ্রাহক যেমন দেখেন
        </LinkButton>
      </div>

      {profile.isHidden && (
        <div data-under-review role="alert" className="flex items-start gap-3 rounded-2xl border border-warning bg-warning-soft p-4 text-warning-foreground">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <p className="text-sm">{profile.hiddenReason === "suspended" ? "আপনার প্রোফাইল বন্ধ করা হয়েছে।" : "কয়েকজন রিপোর্ট করেছেন — Grihox যাচাই শেষ না করা পর্যন্ত খোঁজায় দেখাবে না।"}</p>
        </div>
      )}

      <BusyToggle isBusy={profile.isBusy} />

      <Link href="/engineer/projects" data-dash-projects className="flex items-center gap-3 rounded-2xl border border-primary/30 bg-primary-soft p-4 hover:border-primary">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface text-primary">
          <FolderKanban className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-bold text-primary">
            {toBanglaNumber(profile.projectCount)}টা প্রকল্প{profile.projectLimit !== null ? ` / ${toBanglaNumber(profile.projectLimit)}` : ""}
          </span>
          <span className="block text-xs text-muted">package: {PLAN_NAMES[profile.plan]} · সেরা কাজ বাছুন, গ্রাহকের মতামত চান</span>
        </span>
        {profile.projectCount === 0 ? <Plus className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" /> : <ChevronRight className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />}
      </Link>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        <StatCard icon={Gauge} label="প্রোফাইল পূরণ">
          <p data-completeness className="text-2xl font-bold">
            {toBanglaNumber(profile.completeness)}%
          </p>
          <div className="h-2 overflow-hidden rounded-full bg-background" aria-hidden="true">
            <div className="h-full rounded-full bg-primary" style={{ width: `${profile.completeness}%` }} />
          </div>
        </StatCard>
        <StatCard icon={Star} label="রেটিং">
          <p className="text-2xl font-bold">{profile.ratingCount ? toBanglaNumber(profile.ratingAvg.toFixed(1)) : "—"}</p>
          <p className="text-xs text-muted">{profile.ratingCount ? `${toBanglaNumber(profile.ratingCount)} জন` : "গ্রাহকের মতামত চান"}</p>
        </StatCard>
        <Link href="/engineer/stats" className="col-span-2 rounded-2xl hover:ring-1 hover:ring-primary sm:col-span-1">
          <StatCard icon={BarChart3} label="কতজন দেখেছেন" className="h-full">
            <p className="text-2xl font-bold">{totals ? toBanglaNumber(totals.views) : "—"}</p>
            <p className="text-xs text-muted">{totals ? `শেষ ৩০ দিন · ${toBanglaNumber(totals.reveals)} জন নম্বর দেখেছেন` : "শেষ ৩০ দিন"}</p>
          </StatCard>
        </Link>
      </div>

      <Card data-todo className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold">প্রোফাইল আরও ভালো করুন</h2>
          <span className="text-sm text-muted">{left ? `${toBanglaNumber(left)}টা বাকি` : "সব হয়েছে"}</span>
        </div>
        <ul className="flex flex-col gap-1">
          {todo.map(({ key, label, hint, href, isDone }) => (
            <li key={key}>
              <Link href={href} data-todo-item={key} data-done={isDone} className="flex min-h-14 items-center gap-3 rounded-xl px-2 py-2 hover:bg-primary-soft">
                <span className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-full border", isDone ? "border-success bg-success text-white" : "border-border bg-surface")} aria-hidden="true">
                  {isDone && <Check className="h-4 w-4" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={cn("block text-sm font-semibold", isDone && "text-muted line-through")}>{label}</span>
                  <span className="block text-xs text-muted">{hint}</span>
                </span>
                {!isDone && <ChevronRight className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />}
              </Link>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
};

export default EngineerDashboardPage;
