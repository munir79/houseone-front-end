"use client";

import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { PRODUCT_LABELS, money, monthName } from "@/lib/staffBilling";
import { useGetBillingRevenueQuery } from "@/redux/api/staffApi";

const Kpi = ({ label, value, note, dataKey }) => (
  <div data-revenue-kpi={dataKey} className="flex flex-col gap-1 rounded-2xl bg-surface p-5 shadow-card ring-1 ring-border">
    <p className="text-sm font-semibold text-muted">{label}</p>
    <p className="text-2xl font-bold tabular-nums">{value}</p>
    {note && <p className="text-xs text-muted">{note}</p>}
  </div>
);

// আয় — এই মাস, গত মাস, ১২ মাসের bar, product অনুযায়ী
const RevenuePanel = () => {
  const { data, isLoading } = useGetBillingRevenueQuery();
  const view = data?.data;
  if (isLoading || !view) return <Skeleton className="h-96 w-full rounded-2xl" />;
  const top = Math.max(...view.months.map(({ amount }) => amount), 1);
  const change = view.lastMonth.amount ? Math.round(((view.thisMonth.amount - view.lastMonth.amount) / view.lastMonth.amount) * 100) : null;
  const productTop = Math.max(...view.byProduct.map(({ amount }) => amount), 1);

  return (
    <div data-billing-revenue className="flex flex-col gap-4">
      {view.mode === "sandbox" && <p className="rounded-xl bg-info-soft px-4 py-2.5 text-sm text-info-foreground">Sandbox mode — these are test payments, not real money.</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi dataKey="month" label="This month" value={money(view.thisMonth.amount)} note={change === null ? `${view.thisMonth.count} payments` : `${change >= 0 ? "+" : ""}${change}% vs last month · ${view.thisMonth.count} payments`} />
        <Kpi dataKey="last" label="Last month" value={money(view.lastMonth.amount)} note={`${view.lastMonth.count} payments`} />
        <Kpi dataKey="average" label="Average payment" value={money(view.thisMonth.average)} note="This month" />
        <Kpi dataKey="year" label="Last 12 months" value={money(view.total12)} />
      </div>

      <section className="flex min-w-0 flex-col gap-4 rounded-2xl bg-surface p-5 shadow-card ring-1 ring-border">
        <h2 className="text-base font-bold">Revenue by month</h2>
        <div className="overflow-x-auto">
          <div role="img" aria-label="Revenue for the last 12 months" className="flex h-56 min-w-[480px] items-end gap-2 border-b border-border pt-8">
            {view.months.map(({ month, amount, count }, index) => {
              const isNow = index === view.months.length - 1;
              return (
                <div key={month} data-revenue-bar={month} className="group relative flex h-full flex-1 flex-col items-center justify-end">
                  <span className="pointer-events-none absolute -top-1 z-10 -translate-y-full rounded-lg bg-sidebar px-2.5 py-1.5 text-xs whitespace-nowrap text-sidebar-foreground opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
                    {monthName(month)} {month.slice(0, 4)}: <span className="font-bold">{money(amount)}</span> · {count}
                  </span>
                  <span className={cn("w-full max-w-10 rounded-t transition-colors", amount ? (isNow ? "bg-primary" : "bg-primary/60 group-hover:bg-primary") : "bg-chart-track")} style={{ height: `${Math.max(amount ? (amount / top) * 100 : 2, 2)}%` }} />
                </div>
              );
            })}
          </div>
          <div className="flex min-w-[480px] gap-2 pt-2">
            {view.months.map(({ month }) => (
              <span key={month} className="flex-1 text-center text-xs text-muted">
                {monthName(month)}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-2xl bg-surface p-5 shadow-card ring-1 ring-border">
        <h2 className="text-base font-bold">This month by product</h2>
        <ul className="flex flex-col gap-3">
          {view.byProduct.map(({ product, amount, count }) => (
            <li key={product} data-revenue-product={product} className="grid grid-cols-[88px_minmax(0,1fr)_auto] items-center gap-3 text-sm">
              <span className="font-medium">{PRODUCT_LABELS[product]}</span>
              <span className="h-2.5 overflow-hidden rounded-full bg-chart-track">
                <span className="block h-full rounded-full bg-primary" style={{ width: `${(amount / productTop) * 100}%` }} />
              </span>
              <span className="text-right tabular-nums">
                <span className="font-bold">{money(amount)}</span>
                <span className="text-muted"> · {count}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};

export default RevenuePanel;
