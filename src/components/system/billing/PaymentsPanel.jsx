"use client";

import { useState } from "react";
import { AlertTriangle, ChevronDown, ChevronLeft, ChevronRight, Receipt, RefreshCw, Search } from "lucide-react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { PAYMENT_TONES, PLAN_NAMES, PRODUCT_LABELS, dateText, money, timeText } from "@/lib/staffBilling";
import { useCheckBillingPaymentMutation, useGetBillingPaymentsQuery } from "@/redux/api/staffApi";

const STATUSES = [
  { value: "", label: "All statuses" },
  { value: "completed", label: "Completed" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "review", label: "Paid — needs review" },
];
const selectClass = "min-h-10 rounded-xl border border-border bg-surface px-3 text-sm font-medium";
const RESULT_TEXT = { completed: "bKash says paid — time added", failed: "bKash says not paid — marked failed", pending: "bKash hasn't finished yet — try again later" };

const Detail = ({ label, children }) => (
  <div className="min-w-0">
    <dt className="text-xs text-muted">{label}</dt>
    <dd className="font-medium break-words">{children}</dd>
  </div>
);

// সব payment — অবস্থা, product, তারিখ, খোঁজা; super অপেক্ষারটা bKash এ জানতে পারেন
const PaymentsPanel = ({ query, go, isSuper }) => {
  const [search, setSearch] = useState(query.q);
  const [openId, setOpenId] = useState(null);
  const { data, isFetching } = useGetBillingPaymentsQuery({ status: query.status, product: query.product, from: query.from, to: query.to, q: query.q, page: query.page }, { pollingInterval: 60000 });
  const [checkPayment, { isLoading: isChecking }] = useCheckBillingPaymentMutation();
  const view = data?.data;

  const check = async (id) => {
    try {
      const { result } = (await checkPayment(id).unwrap()).data;
      toast[result === "pending" ? "info" : "success"](RESULT_TEXT[result]);
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't reach bKash"));
    }
  };

  return (
    <div data-billing-payments className="flex flex-col gap-4">
      {view && (view.alerts.review > 0 || view.alerts.stuck > 0) && (
        <div className="flex flex-wrap gap-2">
          {view.alerts.review > 0 && (
            <button type="button" data-alert="review" onClick={() => go({ status: "review" })} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-danger-soft px-3 text-sm font-semibold text-danger-foreground">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              {view.alerts.review} paid but time not added
            </button>
          )}
          {view.alerts.stuck > 0 && (
            <button type="button" data-alert="stuck" onClick={() => go({ status: "pending" })} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-warning-soft px-3 text-sm font-semibold text-warning-foreground">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              {view.alerts.stuck} pending over 30 minutes
            </button>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            go({ q: search.trim() });
          }}
          className="flex min-h-10 min-w-0 flex-1 basis-full items-center gap-2 rounded-xl border border-border bg-surface px-3 sm:max-w-sm sm:basis-auto"
        >
          <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
          <input data-payment-search value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Receipt, TrxID, name, email or phone" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
        </form>
        <select aria-label="Status" value={query.status} onChange={(e) => go({ status: e.target.value })} className={selectClass}>
          {STATUSES.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select aria-label="Product" value={query.product} onChange={(e) => go({ product: e.target.value })} className={selectClass}>
          <option value="">All products</option>
          {Object.entries(PRODUCT_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <label className="flex min-h-10 items-center gap-2 rounded-xl border border-border bg-surface px-3 text-sm text-muted">
          From
          <input type="date" aria-label="From" value={query.from} onChange={(e) => go({ from: e.target.value })} className="bg-transparent text-foreground outline-none" />
        </label>
        <label className="flex min-h-10 items-center gap-2 rounded-xl border border-border bg-surface px-3 text-sm text-muted">
          To
          <input type="date" aria-label="To" value={query.to} onChange={(e) => go({ to: e.target.value })} className="bg-transparent text-foreground outline-none" />
        </label>
      </div>

      {!view ? (
        <Skeleton className="h-64 w-full rounded-2xl" />
      ) : view.rows.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl bg-surface px-4 py-14 text-center shadow-card ring-1 ring-border">
          <Receipt className="h-8 w-8 text-primary" aria-hidden="true" />
          <p className="font-semibold">No payments here</p>
        </div>
      ) : (
        <ul className={cn("flex flex-col gap-2 transition-opacity", isFetching && "opacity-60")}>
          {view.rows.map((row) => {
            const isOpen = openId === row.id;
            return (
              <li key={row.id} data-payment-row={row.invoice} className="rounded-2xl bg-surface shadow-card ring-1 ring-border">
                <button type="button" aria-expanded={isOpen} onClick={() => setOpenId(isOpen ? null : row.id)} className="flex w-full flex-col gap-2 p-4 text-left sm:flex-row sm:items-center sm:gap-4">
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <p className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-primary">{row.invoice}</span>
                      <span className={cn("rounded-full px-2 py-0.5 font-semibold", PAYMENT_TONES[row.status])}>{row.status}</span>
                      {row.needsReview && <span className="rounded-full bg-danger px-2 py-0.5 font-bold text-primary-foreground">needs review</span>}
                      {row.stuck && <span className="rounded-full bg-warning-soft px-2 py-0.5 font-semibold text-warning-foreground">over 30 min</span>}
                      <span className="rounded-full bg-canvas px-2 py-0.5 font-semibold text-muted">
                        {PRODUCT_LABELS[row.product]} · {PLAN_NAMES[row.plan] ?? row.plan} · {row.months} mo
                      </span>
                      {row.mode === "sandbox" && <span className="rounded-full bg-info-soft px-2 py-0.5 font-semibold text-info-foreground">sandbox</span>}
                    </p>
                    <p className="truncate text-sm font-semibold">
                      {row.user?.name ?? "Deleted user"} <span className="font-normal text-muted">· {row.user?.email}</span>
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="text-right">
                      <span className="block text-base font-bold tabular-nums">{money(row.amount)}</span>
                      <span className="block text-xs text-muted">{timeText(row.createdAt)}</span>
                    </span>
                    <ChevronDown className={cn("h-4 w-4 text-muted transition-transform", isOpen && "rotate-180")} aria-hidden="true" />
                  </div>
                </button>
                {isOpen && (
                  <div data-payment-detail className="flex flex-col gap-4 border-t border-border p-4">
                    <dl className="grid gap-3 text-sm sm:grid-cols-3">
                      <Detail label="TrxID">{row.trxID ?? "—"}</Detail>
                      <Detail label="bKash number">{row.payer || "—"}</Detail>
                      <Detail label="Paid at">{timeText(row.completedAt)}</Detail>
                      <Detail label="Package until">{dateText(row.paidUntil)}</Detail>
                      {row.extraPlaces > 0 && <Detail label="Extra places">{row.extraPlaces}</Detail>}
                      {row.failReason && <Detail label="Note">{row.failReason}</Detail>}
                    </dl>
                    {isSuper && row.status === "pending" && (
                      <Button size="sm" variant="secondary" className="w-fit" data-payment-check isLoading={isChecking} onClick={() => check(row.id)}>
                        <RefreshCw className="h-4 w-4" aria-hidden="true" />
                        Check with bKash
                      </Button>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {view && view.meta.pages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button type="button" disabled={view.meta.page <= 1} onClick={() => go({ page: String(view.meta.page - 1) })} className="inline-flex min-h-10 items-center gap-1 rounded-xl bg-primary-soft px-3 text-sm font-semibold text-primary disabled:opacity-40">
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Previous
          </button>
          <span className="text-sm text-muted">
            Page {view.meta.page} of {view.meta.pages}
          </span>
          <button type="button" disabled={view.meta.page >= view.meta.pages} onClick={() => go({ page: String(view.meta.page + 1) })} className="inline-flex min-h-10 items-center gap-1 rounded-xl bg-primary-soft px-3 text-sm font-semibold text-primary disabled:opacity-40">
            Next
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
};

export default PaymentsPanel;
