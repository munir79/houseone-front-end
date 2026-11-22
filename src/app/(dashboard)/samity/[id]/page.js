"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowDownCircle, ArrowLeftRight, ArrowUpCircle, CheckCircle2, ChevronRight, Landmark, Smartphone, Store, Wallet } from "lucide-react";
import { TransferModal } from "@/components/samity/FundModals";
import SamityShell from "@/components/samity/SamityShell";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import LinkButton from "@/components/ui/LinkButton";
import Skeleton from "@/components/ui/Skeleton";
import StatStrip from "@/components/ui/StatStrip";
import { formatMoney } from "@/lib/formatMoney";
import { samityPath } from "@/lib/navigation";
import { billTitle, monthName, placeLabel, shopLabel } from "@/lib/samityOptions";
import { formatDate } from "@/lib/tenancyOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useGetSamityOverviewQuery } from "@/redux/features/samity/samityApi";

const PLACE_ICON = { Hand: Wallet, Bank: Landmark, Mobile: Smartphone };

// সমিতির Overview — তহবিল, এ মাসের আয়-খরচ, বাকি, টাকা কোথায় কত
const Overview = ({ samity, can }) => {
  const { data, isLoading } = useGetSamityOverviewQuery(samity._id);
  const [isMoving, setIsMoving] = useState(false);
  const overview = data?.data;
  if (isLoading || !overview) return <Skeleton className="h-64 w-full rounded-2xl" />;

  const { thisMonth } = overview;
  return (
    <div className="flex flex-col gap-4">
      {overview.closePending.length > 0 && (
        <Link href={samityPath(samity._id, "fund")} data-close-pending className="flex items-start gap-2 rounded-xl border border-warning/40 bg-warning-soft px-4 py-3 text-sm text-warning-foreground">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            <span className="font-semibold">{overview.closePending.map(monthName).join(", ")}</span> এর হিসাব এখনো বন্ধ হয়নি। মিলিয়ে বন্ধ করুন →
          </span>
        </Link>
      )}

      <StatStrip
        items={[
          { key: "fund", label: "তহবিলে এখন", value: formatMoney(overview.fund), hint: overview.hasAccounts ? "নগদ + account" : "নগদ", icon: Landmark },
          { key: "income", label: `${monthName(thisMonth.month)} উঠেছে`, value: formatMoney(thisMonth.income), icon: ArrowDownCircle, tone: "blue" },
          { key: "expense", label: `${monthName(thisMonth.month)} খরচ`, value: formatMoney(thisMonth.expense), icon: ArrowUpCircle, tone: "amber" },
          { key: "due", label: "মোট বাকি", value: formatMoney(overview.due), hint: `${toBanglaNumber(overview.dueShops)}টি দোকান`, icon: Store, tone: "red" },
        ]}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card flush data-cash-holders className="overflow-hidden">
          <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
            <h2 className="flex items-center gap-2 text-base font-bold">
              <Wallet className="h-5 w-5 text-primary" aria-hidden="true" />
              টাকা কোথায় আছে
            </h2>
            {overview.check.ok ? (
              <span data-check-ok className="flex items-center gap-1 text-sm font-semibold text-success">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                হিসাব মিলেছে
              </span>
            ) : (
              <span data-check-bad className="text-sm font-semibold text-danger">হিসাব মেলেনি — দেখুন</span>
            )}
          </div>
          <ul className="divide-y divide-border">
            {overview.places.map((place) => {
              const Icon = PLACE_ICON[place.type === "Hand" ? "Hand" : place.kind];
              return (
                <li key={place.key}>
                  <Link href={samityPath(samity._id, `fund?tab=places&place=${place.key}`)} data-place={place.name} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm hover:bg-background">
                    <span className="flex min-w-0 items-center gap-2">
                      <Icon className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                      <span className="min-w-0 wrap-break-word">
                        {place.type === "Hand" ? `${placeLabel(place)} নগদ` : place.name}
                        {place.type === "Hand" && !place.isActive && <span className="text-muted"> (কমিটিতে নেই)</span>}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1">
                      <span className={place.amount < 0 ? "font-semibold text-danger tabular-nums" : "font-semibold tabular-nums"}>{formatMoney(place.amount)}</span>
                      <ChevronRight className="h-4 w-4 text-muted" aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              );
            })}
            <li className="flex items-center justify-between gap-3 bg-primary-soft px-4 py-2.5 text-base font-bold text-primary">
              <span>মোট তহবিল</span>
              <span className="tabular-nums">{formatMoney(overview.fund)}</span>
            </li>
          </ul>
          {can("bank") && (
            <div className="border-t border-border px-4 py-3">
              <Button size="sm" variant="outline" className="w-full sm:w-fit" onClick={() => setIsMoving(true)}>
                <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
                টাকা সরান (জমা, তোলা, হাত বদল)
              </Button>
            </div>
          )}
        </Card>

        <Card flush className="overflow-hidden">
          <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
            <h2 className="text-base font-bold">সাম্প্রতিক রসিদ</h2>
            <Link href={samityPath(samity._id, "fees?tab=receipts")} className="text-sm font-semibold text-primary hover:underline">
              সব রসিদ →
            </Link>
          </div>
          {overview.recent.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-muted">এখনো কোনো চাঁদা নেওয়া হয়নি।</p>
          ) : (
            <ul className="divide-y divide-border">
              {overview.recent.map((receipt) => (
                <li key={receipt._id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <span className="min-w-0">
                    <span className="block text-sm font-medium">
                      {shopLabel(receipt.shopName, receipt.businessName)} · {receipt.payerName || "—"}
                    </span>
                    <span className="block text-xs text-muted">
                      {receipt.receiptNo} · {billTitle(receipt)} · {formatDate(receipt.paidAt)} · {receipt.toAccountName ? `সরাসরি ${receipt.toAccountName} এ` : receipt.collectorName}
                    </span>
                  </span>
                  <span className="shrink-0 text-sm font-semibold tabular-nums">{formatMoney(receipt.amount)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {overview.shopCount === 0 && (
        <Card className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm">শুরু করতে মার্কেটের দোকানগুলো যোগ করুন, তারপর মাসের চাঁদার বিল করুন।</p>
          <LinkButton href={samityPath(samity._id, "shops")} size="sm">
            দোকান যোগ করুন
          </LinkButton>
        </Card>
      )}
      {isMoving && <TransferModal samity={samity} can={can} onClose={() => setIsMoving(false)} />}
    </div>
  );
};

const SamityOverviewPage = () => <SamityShell>{(samity, can) => <Overview samity={samity} can={can} />}</SamityShell>;

export default SamityOverviewPage;
