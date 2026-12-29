"use client";

import { BadgeCheck } from "lucide-react";
import Modal from "@/components/ui/Modal";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/formatMoney";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

const hasBreakdown = (bid) => bid.fare !== null && bid.fare !== undefined;
const dash = <span className="text-muted">—</span>;

// কোন সারিতে সবচেয়ে ভালো — রেটিং, ট্রিপ, দূরত্ব; দামের সারিতে কখনো নয় (কম দাম আলাদা করে দেখানো নয়)
const bestOf = (bids, valueOf, pick = Math.max) => {
  const values = bids.map(valueOf).filter((value) => value !== null && value !== undefined);
  if (values.length < 2) return null;
  const best = pick(...values);
  return values.filter((value) => value === best).length === values.length ? null : best;
};

const ROWS = [
  { key: "price", label: "মোট দাম", cell: (bid) => <span className="text-base font-bold">{formatMoney(bid.price)}</span> },
  { key: "fare", label: "গাড়ি ভাড়া", cell: (bid) => (hasBreakdown(bid) ? formatMoney(bid.fare) : dash) },
  { key: "labour", label: "লেবার", cell: (bid) => (bid.labourCount > 0 ? (hasBreakdown(bid) ? `${toBanglaNumber(bid.labourCount)} জন × ${formatMoney(bid.labourRate)}` : `${toBanglaNumber(bid.labourCount)} জন`) : dash) },
  { key: "packing", label: "প্যাকিং", cell: (bid) => (bid.includesPacking ? (bid.packingPrice ? formatMoney(bid.packingPrice) : "দামের মধ্যে") : dash) },
  { key: "other", label: "অন্য খরচ", cell: (bid) => (bid.otherPrice > 0 ? `${bid.otherLabel} ${formatMoney(bid.otherPrice)}` : dash) },
  { key: "vehicle", label: "গাড়ি", cell: (bid) => bid.vehicleTypeName },
  {
    key: "rating",
    label: "রেটিং",
    value: (bid) => (bid.vendor.ratingCount ? bid.vendor.ratingAvg : null),
    cell: (bid) => (bid.vendor.ratingCount ? `★ ${toBanglaNumber(bid.vendor.ratingAvg.toFixed(1))} (${toBanglaNumber(bid.vendor.ratingCount)})` : "নতুন"),
  },
  { key: "trips", label: "শেষ করা ট্রিপ", value: (bid) => bid.vendor.jobsDone, cell: (bid) => `${toBanglaNumber(bid.vendor.jobsDone)}টা` },
  { key: "distance", label: "গ্যারেজ কত দূরে", value: (bid) => bid.vendor.distanceKm, pick: Math.min, cell: (bid) => (bid.vendor.distanceKm !== null && bid.vendor.distanceKm !== undefined ? `${toBanglaNumber(bid.vendor.distanceKm)} কিমি` : dash) },
  {
    key: "verified",
    label: "কাগজ যাচাই",
    cell: (bid) =>
      bid.vendor.isVerified ? (
        <span className="inline-flex items-center gap-1 font-semibold text-success-foreground">
          <BadgeCheck className="h-4 w-4" aria-hidden="true" />
          হ্যাঁ
        </span>
      ) : (
        "এখনো না"
      ),
  },
  { key: "cancels", label: "সম্প্রতি বাতিল", cell: (bid) => (bid.vendor.recentCancels ? <span className="font-semibold text-warning-foreground">{toBanglaNumber(bid.vendor.recentCancels)} বার</span> : "নেই") },
  { key: "answer", label: "প্রশ্নের উত্তর", cell: (bid) => (bid.question ? bid.answer || <span className="text-muted">উত্তর আসেনি</span> : dash) },
];

// সব দাম পাশাপাশি — প্রতিটা কলাম একজন গাড়িওয়ালা; ফোনে পাশে সরানো যায়, বাঁয়ের নাম আটকে থাকে
const BidCompare = ({ bids, canChoose, onChoose, onClose }) => {
  const best = Object.fromEntries(ROWS.filter((row) => row.value).map((row) => [row.key, bestOf(bids, row.value, row.pick)]));
  return (
    <Modal title="সব বিড তুলনা" size="xl" onClose={onClose}>
      <div data-bid-compare className="-mx-5 overflow-x-auto">
        <table className="w-full min-w-max border-separate border-spacing-0 text-sm">
          <thead>
            <tr>
              <th className="sticky left-0 z-10 bg-surface px-3 py-2 text-left text-xs font-semibold text-muted" />
              {bids.map((bid) => (
                <th key={bid._id} scope="col" className="min-w-36 border-b border-border px-3 py-2 text-left align-bottom">
                  <span className="flex items-center gap-1 font-bold">
                    <span className="max-w-40 truncate">{bid.vendor.name}</span>
                    {bid.vendor.isVerified && <BadgeCheck className="h-4 w-4 shrink-0 text-success" aria-label="যাচাই করা" />}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.key} data-compare-row={row.key}>
                <th scope="row" className="sticky left-0 z-10 border-b border-border bg-surface px-3 py-2 text-left text-xs font-semibold whitespace-nowrap text-muted shadow-[1px_0_0_var(--color-border)]">
                  {row.label}
                </th>
                {bids.map((bid) => {
                  const isBest = row.value && best[row.key] !== null && row.value(bid) === best[row.key];
                  return (
                    <td key={bid._id} data-best={isBest || undefined} className={cn("border-b border-border px-3 py-2 align-top", isBest && "bg-success-soft/70 font-semibold text-success-foreground")}>
                      {row.cell(bid)}
                    </td>
                  );
                })}
              </tr>
            ))}
            {canChoose && (
              <tr>
                <th className="sticky left-0 z-10 bg-surface px-3 py-3" />
                {bids.map((bid) => (
                  <td key={bid._id} className="px-3 py-3">
                    <button type="button" data-compare-choose={bid.vendor.name} onClick={() => onChoose(bid)} className="inline-flex min-h-10 w-full items-center justify-center rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">
                      বাছুন
                    </button>
                  </td>
                ))}
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-muted">সবুজ ঘর — ওই সারিতে সবচেয়ে ভালো (রেটিং, ট্রিপ, কাছে)। দাম পাশাপাশি দেখুন, তবে শুধু কম দাম দেখে নয় — রেটিং আর বাতিলের হিসাবও দেখুন।</p>
    </Modal>
  );
};

export default BidCompare;
