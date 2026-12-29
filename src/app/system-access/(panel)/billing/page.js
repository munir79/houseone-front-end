"use client";

import { Suspense } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { BarChart3, Layers, Power, Receipt } from "lucide-react";
import PaymentsPanel from "@/components/system/billing/PaymentsPanel";
import PlansPanel from "@/components/system/billing/PlansPanel";
import RevenuePanel from "@/components/system/billing/RevenuePanel";
import SwitchPanel from "@/components/system/billing/SwitchPanel";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { useGetStaffMeQuery } from "@/redux/api/staffApi";

const TABS = [
  { key: "switch", label: "Switch", icon: Power, superOnly: true },
  { key: "revenue", label: "Revenue", icon: BarChart3, superOnly: true },
  { key: "payments", label: "Payments", icon: Receipt },
  { key: "plans", label: "Plans", icon: Layers, superOnly: true },
];

// Billing — switch, আয়, payment, package; support শুধু payment দেখেন
const BillingBoard = () => {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { data, isLoading } = useGetStaffMeQuery();
  const isSuper = data?.data?.staffRole === "super";
  const tabs = TABS.filter(({ superOnly }) => isSuper || !superOnly);
  const asked = params.get("tab");
  const tab = tabs.some(({ key }) => key === asked) ? asked : tabs[0]?.key;
  const query = { status: params.get("status") || "", product: params.get("product") || "", from: params.get("from") || "", to: params.get("to") || "", q: params.get("q") || "", page: params.get("page") || "1" };

  const go = (changes) => {
    const next = new URLSearchParams(params.toString());
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    if (!("page" in changes)) next.delete("page");
    router.push(`${pathname}?${next.toString()}`, { scroll: false });
  };

  if (isLoading || !data) return <Skeleton className="h-96 w-full rounded-2xl" />;

  return (
    <div data-staff-billing className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Billing</h1>
        <p className="text-sm text-muted">{isSuper ? "Payment switch, money in, and who is on which package." : "All bKash payments — use this to check a payment ticket."}</p>
      </div>

      {tabs.length > 1 && (
        <div role="tablist" className="grid grid-cols-2 gap-1 rounded-2xl bg-surface p-1 shadow-card ring-1 ring-border sm:flex sm:w-fit">
          {tabs.map(({ key, label, icon: Icon }) => (
            <button key={key} type="button" role="tab" aria-selected={tab === key} data-billing-tab={key} onClick={() => router.push(`${pathname}?tab=${key}`, { scroll: false })} className={cn("inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors", tab === key ? "bg-primary text-primary-foreground" : "text-muted hover:bg-primary-soft hover:text-foreground")}>
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      )}

      {tab === "switch" && <SwitchPanel />}
      {tab === "revenue" && <RevenuePanel />}
      {tab === "payments" && <PaymentsPanel key={query.q} query={query} go={go} isSuper={isSuper} />}
      {tab === "plans" && <PlansPanel />}
    </div>
  );
};

export default function StaffBillingPage() {
  return (
    <Suspense>
      <BillingBoard />
    </Suspense>
  );
}
