"use client";

import { Info } from "lucide-react";
import PaymentHistory from "@/components/billing/PaymentHistory";
import PlanCard from "@/components/billing/PlanCard";
import LinkButton from "@/components/ui/LinkButton";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import { useWorkspace } from "@/hooks/useWorkspace";
import { useGetBillingPaymentsQuery, useGetBillingPlansQuery, useGetMyBillingQuery } from "@/redux/features/billing/billingApi";

// বাড়িওয়ালার "My Plan" — বাড়ি আর মার্কেটের আলাদা package, কেনা, কোনগুলো চালু, payment এর ইতিহাস
export default function MyPlanPage() {
  const { data, isLoading } = useGetMyBillingQuery();
  const { data: plans } = useGetBillingPlansQuery();
  const { data: payments } = useGetBillingPaymentsQuery();
  const { hasHouse, hasMarket } = useWorkspace();
  const billing = data?.data;
  // যে দিকটা ব্যবহার করেন সেটাই দেখায়; কিছু বাছা না থাকলে বাড়ি
  const shown = (billing?.products ?? []).filter(({ product, usage }) => usage?.places > 0 || (product === "house" ? hasHouse || !hasMarket : hasMarket));

  return (
    <div data-my-plan className="flex flex-col gap-5">
      <PageHeader
        title="My Plan"
        description="Your house and market plans, payments and receipts."
        action={
          <LinkButton href="/pricing" variant="secondary">
            Compare plans
          </LinkButton>
        }
      />
      {billing && !billing.live && (
        <p data-plan-not-live className="flex items-start gap-2 rounded-xl border border-primary/20 bg-primary-soft px-3 py-2.5 text-sm font-medium text-primary">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          Payments aren&apos;t live yet — right now you get every feature free. Buying opens soon.
        </p>
      )}
      {isLoading ? (
        <Skeleton className="h-80 w-full rounded-2xl" />
      ) : (
        shown.map((view) => <PlanCard key={view.product} view={view} pro={plans?.data?.products?.[view.product]?.plans.pro} />)
      )}
      <PaymentHistory payments={payments?.data ?? []} />
    </div>
  );
}
