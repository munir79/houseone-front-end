"use client";

import { useParams } from "next/navigation";
import { Lock, Store, X } from "lucide-react";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import Logo from "@/components/ui/Logo";
import Skeleton from "@/components/ui/Skeleton";
import { formatMoney } from "@/lib/formatMoney";
import { methodLabel } from "@/lib/paymentOptions";
import { BILL_STATUS, billTitle, shopLabel } from "@/lib/samityOptions";
import { formatDate } from "@/lib/tenancyOptions";
import { useGetPublicSamityShopQuery } from "@/redux/features/samity/samityApi";

// দোকান মালিকের নিজের পাতা — login নেই; শুধু এই দোকানের তাঁর সময়ের বিল আর রসিদ
const ShopViewPage = () => {
  const { token } = useParams();
  const { data, error, isLoading } = useGetPublicSamityShopQuery(token);
  const view = data?.data;

  if (isLoading) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-4 px-4 py-6">
        <Skeleton className="h-72 w-full rounded-2xl" />
      </main>
    );
  }

  if (error || !view) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-md flex-col gap-4 px-4 py-6">
        <div className="flex justify-center">
          <Logo />
        </div>
        <Card className="flex flex-col items-center gap-2 py-10 text-center">
          <X className="h-10 w-10 text-danger" strokeWidth={1.5} aria-hidden="true" />
          <h1 className="text-lg font-semibold">এই link আর চালু নেই</h1>
          <p className="text-sm text-muted">সমিতির কমিটির কাছে নতুন link চেয়ে নিন।</p>
        </Card>
      </main>
    );
  }

  const unpaid = view.bills.filter(({ status }) => status !== "Paid");
  return (
    <main data-shop-view className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-4 px-4 py-6">
      <Logo />
      <Card className="flex flex-col gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <Store className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h1 className="text-lg font-bold wrap-break-word">দোকান {shopLabel(view.shopName, view.businessName)}</h1>
            <p className="text-sm text-muted">
              {view.samityName} · {view.marketName}
            </p>
            {view.payerName && <p className="text-sm">{view.payerName}</p>}
          </div>
        </div>
        <div className={view.due > 0 ? "rounded-xl bg-danger-soft px-4 py-3 text-danger-foreground" : "rounded-xl bg-success-soft px-4 py-3 text-success-foreground"}>
          <p className="text-sm">{view.due > 0 ? "মোট বাকি" : "কোনো বাকি নেই"}</p>
          {view.due > 0 && <p data-shop-due className="text-2xl font-bold tabular-nums">{formatMoney(view.due)}</p>}
          <p className="text-xs">মাসিক চাঁদা {formatMoney(view.monthlyFee)}</p>
        </div>
      </Card>

      {unpaid.length > 0 && (
        <Card flush className="overflow-hidden">
          <h2 className="border-b border-border px-4 py-3 text-base font-bold">বাকি বিল</h2>
          <ul data-shop-unpaid className="divide-y divide-border">
            {unpaid.map((bill) => (
              <li key={bill._id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
                <span className="min-w-0 wrap-break-word">{billTitle(bill)}</span>
                <span className="flex shrink-0 items-center gap-2">
                  <span className="font-semibold tabular-nums">{formatMoney(bill.amount - bill.paid)}</span>
                  <Badge variant={BILL_STATUS[bill.status].variant}>{BILL_STATUS[bill.status].label}</Badge>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card flush className="overflow-hidden">
        <h2 className="border-b border-border px-4 py-3 text-base font-bold">রসিদ</h2>
        {view.receipts.length === 0 ? (
          <p className="px-4 py-6 text-center text-sm text-muted">এখনো কোনো রসিদ নেই।</p>
        ) : (
          <ul data-shop-receipts className="divide-y divide-border">
            {view.receipts.map((receipt) => (
              <li key={receipt._id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
                <span className={receipt.status === "Void" ? "min-w-0 text-muted line-through" : "min-w-0"}>
                  <span className="block font-medium wrap-break-word">
                    {receipt.receiptNo} · {billTitle(receipt)}
                  </span>
                  <span className="block text-xs text-muted">
                    {formatDate(receipt.paidAt)} · {methodLabel(receipt.method)} · নিয়েছেন {receipt.collectorName}
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  <span className="font-semibold tabular-nums">{formatMoney(receipt.amount)}</span>
                  {receipt.status === "Void" && <Badge variant="danger">বাতিল</Badge>}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <p className="flex items-center justify-center gap-1.5 pb-4 text-center text-xs text-muted">
        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
        শুধু আপনার দোকানের হিসাব · ভুল দেখলে সমিতির কমিটিকে জানান · HouseOne
      </p>
    </main>
  );
};

export default ShopViewPage;
