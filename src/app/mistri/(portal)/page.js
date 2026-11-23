"use client";

import Link from "next/link";
import { AlertTriangle, BadgeCheck, BarChart3, Check, ChevronRight, ExternalLink, Gauge, MapPin, QrCode, Star } from "lucide-react";
import MistriBusyToggle from "@/components/mistri/MistriBusyToggle";
import Card from "@/components/ui/Card";
import LinkButton from "@/components/ui/LinkButton";
import { cn } from "@/lib/cn";
import { mistriPath, radiusLabel } from "@/lib/mistriOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useGetMistriStatsQuery, useGetMyMistriProfileQuery } from "@/redux/features/mistri/mistriApi";

// প্রোফাইল ভালো করার তালিকা — প্রতিটা চাপলে সেই পাতায়
const TODO = [
  { key: "photo", label: "নিজের ছবি দিন", hint: "ছবি থাকলে গ্রাহক বেশি ফোন করেন", href: "/mistri/profile" },
  { key: "photos", label: "আগের কাজের ছবি দিন", hint: "৮টা পর্যন্ত", href: "/mistri/photos" },
  { key: "hours", label: "কাজের সময় দিন", hint: "'এখন খোলা' খোঁজায় আসবেন", href: "/mistri/profile" },
  { key: "experienceYears", label: "কত বছরের অভিজ্ঞতা", hint: "কার্ডে দেখায়", href: "/mistri/profile" },
  { key: "visitCharge", label: "ভিজিট চার্জ", hint: "দাম জানা থাকলে কথা সহজ", href: "/mistri/profile" },
  { key: "about", label: "নিজের সম্পর্কে ২–৩ লাইন", hint: "আপনার পাতায় দেখায়", href: "/mistri/profile" },
];

const isDone = (profile, key) => {
  if (key === "photos") return profile.photos.length > 0;
  if (key === "hours") return Boolean(profile.hours?.allDay) || (profile.hours?.from !== null && profile.hours?.from !== undefined);
  return profile[key] !== null && profile[key] !== "" && profile[key] !== undefined;
};

const StatCard = ({ icon: Icon, label, children, soon = false, className, ...props }) => (
  <Card className={cn("flex min-w-0 flex-col gap-2", className)} {...props}>
    <div className="flex items-center justify-between gap-2">
      <span className="flex min-w-0 items-center gap-2 text-sm font-medium text-muted">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
          <Icon className="h-4.5 w-4.5" aria-hidden="true" />
        </span>
        {label}
      </span>
      {soon && <span className="rounded-full bg-background px-2 py-0.5 text-xs font-semibold text-muted">শিগগির</span>}
    </div>
    {children}
  </Card>
);

// মিস্ত্রির ড্যাশবোর্ড — কাজ নিচ্ছি কি না, প্রোফাইল কতটা পূরণ, কী বাকি, আপনার কাজ ও এলাকা
const MistriDashboardPage = () => {
  const { data } = useGetMyMistriProfileQuery();
  const { data: statsData } = useGetMistriStatsQuery(undefined, { refetchOnMountOrArgChange: 60 });
  const profile = data?.data;
  const totals = statsData?.data?.totals;
  if (!profile) return null;

  const todo = TODO.map((item) => ({ ...item, done: isDone(profile, item.key) }));
  const left = todo.filter(({ done }) => !done).length;

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold wrap-break-word">আসসালামু আলাইকুম, {profile.name}</h1>
          <p className="mt-1 flex items-start gap-1 text-sm text-muted">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="min-w-0 wrap-break-word">
              {profile.areaName} ও আশেপাশে · {toBanglaNumber(profile.radiusKm)} কিমি পর্যন্ত
            </span>
          </p>
        </div>
        <LinkButton href={mistriPath(profile)} variant="outline" target="_blank" className="w-full shrink-0 sm:w-fit">
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
          গ্রাহক যেমন দেখেন
        </LinkButton>
      </div>

      {profile.isHidden && (
        <div data-under-review role="alert" className="flex items-start gap-3 rounded-2xl border border-warning bg-warning-soft p-4 text-warning-foreground">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <p className="font-bold">{profile.hiddenReason === "suspended" ? "আপনার প্রোফাইল বন্ধ করা হয়েছে" : "আপনার প্রোফাইল যাচাই হচ্ছে"}</p>
            <p className="text-sm">
              {profile.hiddenReason === "suspended" ? "গ্রাহকের অভিযোগ যাচাই করে প্রোফাইল খোঁজা থেকে সরানো হয়েছে।" : "কয়েকজন গ্রাহক রিপোর্ট করেছেন। HouseOne যাচাই শেষ না করা পর্যন্ত খোঁজায় দেখাবে না। আপনার account আর তথ্য ঠিক থাকবে।"}
            </p>
          </div>
        </div>
      )}

      <MistriBusyToggle isBusy={profile.isBusy} />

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
          <p className="text-xs text-muted">{profile.ratingCount ? `${toBanglaNumber(profile.ratingCount)} জন রেটিং দিয়েছেন` : "এখনো রেটিং নেই"}</p>
        </StatCard>
        <Link href="/mistri/stats" className="col-span-2 rounded-2xl hover:ring-1 hover:ring-primary sm:col-span-1">
          <StatCard icon={BarChart3} label="কতজন দেখেছেন" className="h-full">
            <p data-views-total className="text-2xl font-bold">
              {totals ? toBanglaNumber(totals.views) : "—"}
            </p>
            <p className="text-xs text-muted">{totals ? `শেষ ৩০ দিন · ${toBanglaNumber(totals.reveals)} জন নম্বর দেখেছেন` : "শেষ ৩০ দিন"}</p>
          </StatCard>
        </Link>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-start">
        <Card data-todo className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold">প্রোফাইল আরও ভালো করুন</h2>
            <span className="text-sm text-muted">{left ? `${toBanglaNumber(left)}টা বাকি` : "সব হয়েছে"}</span>
          </div>
          <ul className="flex flex-col gap-1">
            {todo.map(({ key, label, hint, href, done }) => (
              <li key={key}>
                <Link href={href} data-todo-item={key} data-done={done} className="flex min-h-14 items-center gap-3 rounded-xl px-2 py-2 hover:bg-primary-soft">
                  <span className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-full border", done ? "border-success bg-success text-white" : "border-border bg-surface")} aria-hidden="true">
                    {done && <Check className="h-4 w-4" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={cn("block text-sm font-semibold", done && "text-muted line-through")}>{label}</span>
                    <span className="block text-xs text-muted">{hint}</span>
                  </span>
                  {!done && <ChevronRight className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />}
                </Link>
              </li>
            ))}
          </ul>
        </Card>

        <div className="flex flex-col gap-4">
          <Card className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold">আপনার কাজ</h2>
              <Link href="/mistri/profile" className="text-sm font-semibold text-primary hover:underline">
                বদলান
              </Link>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {profile.workTypes.map(({ _id, name }) => (
                <span key={_id} className="rounded-lg bg-primary-soft px-2.5 py-1 text-sm font-medium text-primary">
                  {name}
                </span>
              ))}
            </div>
            <div className="flex flex-col gap-1 border-t border-border pt-3 text-sm">
              <p className="font-medium">এলাকা</p>
              <p className="text-muted wrap-break-word">{profile.areas.map(({ name }) => name).join(" · ")}</p>
              <p className="text-xs text-muted">{radiusLabel(profile.radiusKm)}</p>
            </div>
            <p className={cn("flex items-center gap-1.5 border-t border-border pt-3 text-sm", profile.isVerified ? "text-success" : "text-muted")}>
              <BadgeCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              {profile.isVerified ? "যাচাই করা মিস্ত্রি" : "এখনো যাচাই হয়নি"}
            </p>
          </Card>

          <Link href="/mistri/share" className="flex items-center gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card hover:border-primary">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <QrCode className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold">আপনার link ও QR</span>
              <span className="block text-xs text-muted">ফেসবুকে, WhatsApp-এ বা ভিজিটিং কার্ডে দিন</span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </>
  );
};

export default MistriDashboardPage;
