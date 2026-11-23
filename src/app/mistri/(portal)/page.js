"use client";

import Link from "next/link";
import { ChevronRight, ExternalLink, MapPin, Star } from "lucide-react";
import { toast } from "sonner";
import Card from "@/components/ui/Card";
import LinkButton from "@/components/ui/LinkButton";
import { cn } from "@/lib/cn";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { mistriPath, workNames } from "@/lib/mistriOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useGetMyMistriProfileQuery, useSetMistriBusyMutation } from "@/redux/features/mistri/mistriApi";

// কী বাকি — পূরণ করলে খোঁজায় ভালো দেখায়
const MISSING = [
  ["photo", "নিজের ছবি"],
  ["photos", "কাজের ছবি"],
  ["hours", "কাজের সময়"],
  ["experienceYears", "অভিজ্ঞতা"],
  ["visitCharge", "ভিজিট চার্জ"],
  ["about", "নিজের সম্পর্কে"],
];

const isMissing = (profile, key) => {
  if (key === "photos") return profile.photos.length === 0;
  if (key === "hours") return !profile.hours?.allDay && profile.hours?.from === null;
  return profile[key] === null || profile[key] === "" || profile[key] === undefined;
};

// মিস্ত্রির হোম — এখন কাজ নিচ্ছি কি না এক চাপে; প্রোফাইল কতটা পূরণ; নিজের public পাতা
const MistriHomePage = () => {
  const { data } = useGetMyMistriProfileQuery();
  const [setBusy, { isLoading }] = useSetMistriBusyMutation();
  const profile = data?.data;
  if (!profile) return null;

  const handleBusy = async () => {
    try {
      await setBusy(!profile.isBusy).unwrap();
      toast.success(profile.isBusy ? "এখন কাজ নিচ্ছেন — খোঁজায় উপরে দেখাবে" : "এখন ব্যস্ত — খোঁজায় নিচে দেখাবে");
    } catch (err) {
      toast.error(getErrorMessage(err, "বদলানো যায়নি।"));
    }
  };

  const missing = MISSING.filter(([key]) => isMissing(profile, key));

  return (
    <>
      <div>
        <h1 className="text-xl font-bold wrap-break-word">আসসালামু আলাইকুম, {profile.name}</h1>
        <p className="mt-1 flex items-center gap-1 text-sm text-muted">
          <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="min-w-0 wrap-break-word">
            {profile.areaName} ও আশেপাশে · {toBanglaNumber(profile.radiusKm)} কিমি পর্যন্ত
          </span>
        </p>
      </div>

      <button
        type="button"
        data-busy-switch={profile.isBusy ? "busy" : "free"}
        onClick={handleBusy}
        disabled={isLoading}
        className={cn("flex w-full items-center justify-between gap-4 rounded-2xl border-2 p-4 text-left transition-colors disabled:opacity-70", profile.isBusy ? "border-warning bg-warning-soft" : "border-success bg-success-soft")}
      >
        <span className="min-w-0">
          <span className={cn("block text-lg font-bold", profile.isBusy ? "text-warning-foreground" : "text-success-foreground")}>{profile.isBusy ? "এখন ব্যস্ত" : "এখন কাজ নিচ্ছি"}</span>
          <span className="block text-sm text-muted">{profile.isBusy ? "খোঁজায় নিচে \"এখন ব্যস্ত\" লেখা দেখাবে। চাপলে আবার কাজ নেবেন।" : "খোঁজায় উপরে দেখাচ্ছে। ব্যস্ত হলে চাপুন।"}</span>
        </span>
        <span className={cn("relative h-8 w-14 shrink-0 rounded-full transition-colors", profile.isBusy ? "bg-border" : "bg-success")} aria-hidden="true">
          <span className={cn("absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all", profile.isBusy ? "left-1" : "left-7")} />
        </span>
      </button>

      <Card className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-bold">প্রোফাইল পূরণ</h2>
          <span data-completeness className="text-base font-bold text-primary">
            {toBanglaNumber(profile.completeness)}%
          </span>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-background" aria-hidden="true">
          <div className="h-full rounded-full bg-primary" style={{ width: `${profile.completeness}%` }} />
        </div>
        {missing.length > 0 ? (
          <Link href="/mistri/profile" className="flex items-center justify-between gap-2 rounded-xl bg-background px-3 py-2.5 text-sm hover:bg-primary-soft">
            <span className="min-w-0">
              <span className="font-semibold">বাকি:</span> {missing.map(([, label]) => label).join(", ")}
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
          </Link>
        ) : (
          <p className="text-sm text-success">পুরো প্রোফাইল পূরণ হয়েছে।</p>
        )}
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="text-base font-bold">আপনার কাজ</h2>
        <p className="text-sm">{workNames(profile.workTypes)}</p>
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
          <span className="flex items-center gap-1">
            <Star className="h-4 w-4 text-warning" aria-hidden="true" />
            {profile.ratingCount ? `${toBanglaNumber(profile.ratingAvg.toFixed(1))} (${toBanglaNumber(profile.ratingCount)} জন)` : "এখনো রেটিং নেই"}
          </span>
          {profile.isVerified && <span className="font-semibold text-success">যাচাই করা ✓</span>}
        </div>
        <LinkButton href={mistriPath(profile)} variant="outline" size="sm" className="w-full sm:w-fit" target="_blank">
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
          গ্রাহক যেমন দেখেন
        </LinkButton>
      </Card>

      <p className="rounded-xl bg-primary-soft px-4 py-3 text-sm text-primary">HouseOne মিস্ত্রি এখন সম্পূর্ণ বিনামূল্যে।</p>
    </>
  );
};

export default MistriHomePage;
