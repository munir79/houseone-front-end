"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { MapPin, UserRound } from "lucide-react";
import MistriProfileForm from "@/components/mistri/MistriProfileForm";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useGetMyProfileQuery } from "@/redux/features/auth/authApi";
import { useGetMyMistriProfileQuery } from "@/redux/features/mistri/mistriApi";

const TABS = [
  { value: "profile", label: "প্রোফাইল", icon: UserRound },
  { value: "work", label: "কাজের ধরন ও এলাকা", icon: MapPin },
];

// কী বাকি — backend এর completenessOf এর ঐচ্ছিক ঘর (প্রতিটা ১০%)
const missingOf = (profile) =>
  [
    !profile.photo && { label: "নিজের ছবি" },
    !(profile.hours?.allDay || (profile.hours?.from ?? null) !== null) && { label: "কাজের সময়" },
    (profile.experienceYears ?? null) === null && { label: "অভিজ্ঞতা" },
    !profile.about && { label: "নিজের কথা" },
    (profile.visitCharge ?? null) === null && { label: "ভিজিট চার্জ" },
    !(profile.photos?.length > 0) && { label: "কাজের ছবি", href: "/mistri/photos" },
  ].filter(Boolean);

// প্রোফাইল কতটা পূরণ — দাগ আর বাকি ঘর (গাড়ির প্রোফাইল পাতার মতো)
const Completeness = ({ profile }) => {
  const missing = missingOf(profile);
  return (
    <div data-completeness-strip className="flex flex-col gap-2 rounded-2xl border border-border bg-linear-to-br from-surface to-primary-soft/50 p-3 shadow-card @xl:flex-row @xl:items-center @xl:gap-4">
      <div className="flex items-center gap-3 @xl:w-64">
        <span className="text-2xl font-bold text-primary tabular-nums">{toBanglaNumber(profile.completeness)}%</span>
        <span className="h-2 flex-1 overflow-hidden rounded-full bg-chart-track/60" aria-hidden="true">
          <span className="block h-full rounded-full bg-primary" style={{ width: `${profile.completeness}%` }} />
        </span>
      </div>
      <p className="min-w-0 flex-1 text-sm">
        {missing.length ? (
          <>
            <span className="font-semibold">বাকি: </span>
            {missing.map((item, index) => (
              <span key={item.label}>
                {index > 0 && ", "}
                {item.href ? (
                  <Link href={item.href} className="font-medium text-primary hover:underline">
                    {item.label}
                  </Link>
                ) : (
                  item.label
                )}
              </span>
            ))}
            <span className="text-muted"> — পূরণ করলে score বাড়ে।</span>
          </>
        ) : (
          <span className="font-semibold text-success-foreground">প্রোফাইল পুরো পূরণ হয়েছে।</span>
        )}
      </p>
    </div>
  );
};

// আমার প্রোফাইল — দুই tab: প্রোফাইল (তথ্য, ছবি, সময়, দাম), কাজের ধরন ও এলাকা
const MistriProfileTabs = () => {
  const router = useRouter();
  const pathname = usePathname();
  const tabParam = useSearchParams().get("tab");
  const tab = TABS.some(({ value }) => value === tabParam) ? tabParam : "profile";
  const { data: account } = useGetMyProfileQuery();
  const { data: mine } = useGetMyMistriProfileQuery();
  const profile = mine?.data;
  const pick = (value) => router.replace(value === "profile" ? pathname : `${pathname}?tab=${value}`, { scroll: false });

  if (!profile) return <Skeleton className="h-96 w-full" />;

  return (
    <div data-profile-tabs className="@container flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-bold">আমার প্রোফাইল</h1>
        <p className="mt-1 text-sm text-muted">যত বেশি তথ্য আর কাজের ছবি, তত বেশি মানুষ ফোন করেন।</p>
      </div>
      <Completeness profile={profile} />
      <div role="tablist" aria-label="প্রোফাইলের ভাগ" className="flex w-full gap-1 rounded-lg bg-surface p-1 shadow-input @md:w-fit">
        {TABS.map(({ value, label, icon: Icon }) => (
          <button key={value} type="button" role="tab" aria-selected={tab === value} data-profile-tab={value} onClick={() => pick(value)} className={cn("flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-md px-4 text-sm font-semibold whitespace-nowrap transition-colors", tab === value ? "bg-primary text-primary-foreground" : "text-muted hover:text-primary")}>
            <Icon className="h-4 w-4" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>
      <MistriProfileForm key={`${tab}-${profile.updatedAt}`} profile={profile} account={account?.data} section={tab} />
    </div>
  );
};

const MistriProfilePage = () => (
  <Suspense fallback={<Skeleton className="h-96 w-full" />}>
    <MistriProfileTabs />
  </Suspense>
);

export default MistriProfilePage;
