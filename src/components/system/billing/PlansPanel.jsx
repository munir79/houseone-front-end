"use client";

import { useState } from "react";
import { Gift, Search, UserRound } from "lucide-react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import Skeleton from "@/components/ui/Skeleton";
import Textarea from "@/components/ui/Textarea";
import { cn } from "@/lib/cn";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { PLAN_NAMES, PRODUCT_LABELS, dateText } from "@/lib/staffBilling";
import { useFindBillingUsersQuery, useGetBillingPlansQuery, useGiftBillingTimeMutation } from "@/redux/api/staffApi";

const MONTHS = [1, 3, 6, 12];
const PLAN_TONES = { trial: "bg-info-soft text-info-foreground", free: "bg-canvas text-muted", pro: "bg-primary-soft text-primary", business: "bg-sidebar text-sidebar-foreground", "not started": "bg-canvas text-muted" };
const num = (value) => Number(value ?? 0).toLocaleString("en-IN");

const Panel = ({ title, children, note }) => (
  <section className="flex min-w-0 flex-col gap-4 rounded-2xl bg-surface p-5 shadow-card ring-1 ring-border">
    <div>
      <h2 className="text-base font-bold">{title}</h2>
      {note && <p className="text-xs text-muted">{note}</p>}
    </div>
    {children}
  </section>
);

// উপহারের মেয়াদ — package, কত মাস, কারণ
export const GiftModal = ({ user, product, onClose }) => {
  const [plan, setPlan] = useState(product.giftPlans[0]);
  const [months, setMonths] = useState(1);
  const [reason, setReason] = useState("");
  const [gift, { isLoading }] = useGiftBillingTimeMutation();
  const send = async () => {
    try {
      const result = await gift({ userId: user.id, product: product.product, plan, months, reason }).unwrap();
      toast.success(`Added — ${PLAN_NAMES[plan]} until ${dateText(result.data.paidUntil)}`);
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't add the time"));
    }
  };
  const choice = (active) => cn("min-h-10 rounded-xl px-3 text-sm font-semibold ring-1 transition-colors", active ? "bg-primary text-primary-foreground ring-primary" : "bg-canvas ring-border hover:bg-primary-soft");

  return (
    <Modal title="Gift time" onClose={onClose}>
      <div className="flex flex-col gap-4">
        <p className="text-sm text-muted">
          <span className="font-semibold text-foreground">{user.name}</span> · {PRODUCT_LABELS[product.product]}. No payment is taken. They get a notification and an email.
        </p>
        {product.giftPlans.length > 1 && (
          <div className="flex gap-2">
            {product.giftPlans.map((key) => (
              <button key={key} type="button" data-gift-plan={key} aria-pressed={plan === key} onClick={() => setPlan(key)} className={cn(choice(plan === key), "flex-1")}>
                {PLAN_NAMES[key]}
              </button>
            ))}
          </div>
        )}
        <div className="grid grid-cols-4 gap-2">
          {MONTHS.map((value) => (
            <button key={value} type="button" data-gift-months={value} aria-pressed={months === value} onClick={() => setMonths(value)} className={choice(months === value)}>
              {value} mo
            </button>
          ))}
        </div>
        <Textarea id="giftReason" label="Reason" rows={2} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} />
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button data-gift-confirm disabled={reason.trim().length < 3} isLoading={isLoading} onClick={send}>
            <Gift className="h-4 w-4" aria-hidden="true" />
            Add {months} {months === 1 ? "month" : "months"}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

// কে কোন package এ, শীঘ্রই শেষ, একজন user এর সব package আর উপহার
const PlansPanel = () => {
  const { data, isLoading } = useGetBillingPlansQuery();
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const { data: found, isFetching } = useFindBillingUsersQuery(q, { skip: q.length < 2 });
  const [gifting, setGifting] = useState(null);
  const view = data?.data;
  if (isLoading || !view) return <Skeleton className="h-96 w-full rounded-2xl" />;

  return (
    <div data-billing-plans className="flex flex-col gap-4">
      {!view.live && <p className="rounded-xl bg-warning-soft px-4 py-2.5 text-sm text-warning-foreground">Payments are off — everyone is on Launch (all free) right now. These numbers count from the last time payments were on.</p>}

      <Panel title="Who is on which package">
        <div className="overflow-x-auto">
          <table data-plans-table className="w-full min-w-[440px] text-sm">
            <thead>
              <tr className="text-left text-xs text-muted">
                <th className="py-2 font-semibold">Product</th>
                <th className="py-2 text-right font-semibold">Trial</th>
                <th className="py-2 text-right font-semibold">Free</th>
                <th className="py-2 text-right font-semibold">Pro</th>
                <th className="py-2 text-right font-semibold">Business</th>
              </tr>
            </thead>
            <tbody>
              {view.counts.map((row) => (
                <tr key={row.product} data-plans-row={row.product} className="border-t border-border">
                  <td className="py-2.5 font-medium">{PRODUCT_LABELS[row.product]}</td>
                  <td className="py-2.5 text-right tabular-nums">{num(row.trial)}</td>
                  <td className="py-2.5 text-right tabular-nums">{num(row.free)}</td>
                  <td className="py-2.5 text-right font-semibold tabular-nums">{num(row.pro)}</td>
                  <td className="py-2.5 text-right font-semibold tabular-nums">{row.hasBusiness ? num(row.business) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Ending in the next 7 days" note="Trial or paid time — they already get a reminder.">
          {view.ending.length === 0 ? (
            <p className="rounded-xl bg-canvas px-4 py-6 text-center text-sm text-muted">Nothing ending this week.</p>
          ) : (
            <ul data-plans-ending className="flex flex-col divide-y divide-border">
              {view.ending.map((row) => (
                <li key={`${row.user?.id}-${row.product}`} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{row.user?.name ?? "Deleted user"}</span>
                    <span className="block truncate text-xs text-muted">{row.user?.email}</span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className={cn("block rounded-full px-2 py-0.5 text-xs font-semibold", PLAN_TONES[row.plan])}>
                      {PRODUCT_LABELS[row.product]} · {PLAN_NAMES[row.plan]}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted">ends {dateText(row.endsAt)}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Find a user" note="See their packages, or gift free time with a reason.">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setQ(search.trim());
            }}
            className="flex min-h-10 items-center gap-2 rounded-xl border border-border bg-surface px-3"
          >
            <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
            <input data-plans-search value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name, email or phone — press Enter" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
          </form>
          {q.length >= 2 && (
            <ul data-plans-users className={cn("flex flex-col gap-3 transition-opacity", isFetching && "opacity-60")}>
              {(found?.data?.users ?? []).length === 0 && !isFetching && <li className="rounded-xl bg-canvas px-4 py-4 text-center text-sm text-muted">No one found.</li>}
              {(found?.data?.users ?? []).map((user) => (
                <li key={user.id} data-plans-user={user.id} className="flex flex-col gap-2 rounded-xl bg-canvas p-3">
                  <p className="flex items-center gap-2 text-sm">
                    <UserRound className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span className="min-w-0 truncate">
                      <span className="font-semibold">{user.name}</span> <span className="text-muted">· {user.email}</span>
                    </span>
                  </p>
                  {user.products.length === 0 ? (
                    <p className="text-xs text-muted">No paid products for this account type.</p>
                  ) : (
                    <ul className="flex flex-col gap-1.5">
                      {user.products.map((product) => (
                        <li key={product.product} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface px-3 py-2 text-sm">
                          <span className="flex flex-wrap items-center gap-2">
                            <span className="font-medium">{PRODUCT_LABELS[product.product]}</span>
                            <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", PLAN_TONES[product.plan])}>{PLAN_NAMES[product.plan] ?? product.plan}</span>
                            {product.endsAt && <span className="text-xs text-muted">until {dateText(product.endsAt)}</span>}
                            {product.extras > 0 && <span className="text-xs text-muted">+{product.extras} places</span>}
                          </span>
                          <button type="button" data-gift-open={product.product} disabled={!view.live} title={view.live ? "" : "Payments are off"} onClick={() => setGifting({ user, product })} className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-primary-soft px-2.5 text-xs font-semibold text-primary hover:bg-border disabled:opacity-40">
                            <Gift className="h-3.5 w-3.5" aria-hidden="true" />
                            Gift time
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      {gifting && <GiftModal user={gifting.user} product={gifting.product} onClose={() => setGifting(null)} />}
    </div>
  );
};

export default PlansPanel;
