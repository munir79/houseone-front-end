"use client";

import Link from "next/link";
import { BadgeCheck, BadgeDollarSign, Building2, ClipboardList, CreditCard, Flag, HardHat, Home, LifeBuoy, RefreshCw, Truck, UserRound, Users, Wrench } from "lucide-react";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { useGetStaffOverviewQuery } from "@/redux/api/staffApi";

const TYPES = [
  { key: "owner", label: "Owners", icon: Building2 },
  { key: "customer", label: "Customers", icon: UserRound },
  { key: "mistri", label: "Mistri", icon: Wrench },
  { key: "vehicle", label: "Vehicle owners", icon: Truck },
  { key: "engineer", label: "Engineers", icon: HardHat },
];
const PRODUCTS = { house: "House", market: "Market", engineer: "Engineer", vehicle: "Vehicle", mistri: "Mistri" };
const TYPE_LABELS = Object.fromEntries(TYPES.map(({ key, label }) => [key, label]));

const money = (amount) => `৳${Number(amount ?? 0).toLocaleString("en-IN")}`;
const num = (value) => Number(value ?? 0).toLocaleString("en-IN");
const timeText = (value) => new Date(value).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

const Kpi = ({ icon: Icon, label, value, note, tone = "primary", dataKey }) => (
  <div data-kpi={dataKey} className="flex flex-col gap-3 rounded-2xl bg-surface p-5 shadow-card ring-1 ring-border">
    <div className="flex items-center justify-between">
      <p className="text-sm font-semibold text-muted">{label}</p>
      <span className={cn("flex h-10 w-10 items-center justify-center rounded-xl", tone === "dark" ? "bg-sidebar text-sidebar-accent" : "bg-primary-soft text-primary")}>
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
    </div>
    <p className="text-3xl font-bold tabular-nums">{value}</p>
    {note && <p className="text-xs text-muted">{note}</p>}
  </div>
);

const Panel = ({ title, children, action }) => (
  <section className="flex min-w-0 flex-col gap-4 rounded-2xl bg-surface p-5 shadow-card ring-1 ring-border">
    <div className="flex items-center justify-between gap-3">
      <h2 className="text-base font-bold">{title}</h2>
      {action}
    </div>
    {children}
  </section>
);

// দলের Overview — user, আয়, চালু পোস্ট, অপেক্ষার কাজ, payment switch
export default function StaffOverviewPage() {
  const { data, isLoading, isFetching, refetch } = useGetStaffOverviewQuery();
  const view = data?.data;

  if (isLoading || !view) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((index) => (
            <Skeleton key={index} className="h-36 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  const { users, payments, live, pending, billing } = view;
  const pendingTotal = pending.tickets + pending.verifications + pending.reports;

  return (
    <div data-staff-overview className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Overview</h1>
          <p className="text-sm text-muted">Updated {timeText(view.generatedAt)}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/system-access/billing" data-billing-state className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold", billing.live ? "bg-success-soft text-success-foreground" : "bg-warning-soft text-warning-foreground")}>
            <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
            {billing.live ? `Payments ON since ${new Date(billing.liveAt).toLocaleDateString("en-GB")}` : "Payments OFF — everyone free"}
          </Link>
          <button type="button" onClick={refetch} disabled={isFetching} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-primary-soft px-3 text-sm font-semibold text-primary hover:bg-border disabled:opacity-60">
            <RefreshCw className={cn("h-4 w-4", isFetching && "animate-spin")} aria-hidden="true" />
            Refresh
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi dataKey="users" icon={Users} label="Users" value={num(users.total)} note={`${num(users.today)} today · ${num(users.month)} this month`} />
        <Kpi dataKey="revenue" icon={BadgeDollarSign} label="Revenue this month" value={money(payments.month)} note={`${money(payments.today)} today · ${num(payments.count)} payments`} tone="dark" />
        <Kpi dataKey="live" icon={ClipboardList} label="Live posts" value={num(live.toLet + live.sale + live.jobs + live.bookings + live.builds)} note="To-Let, Buy & Sell, jobs, trips, projects" />
        <Kpi dataKey="pending" icon={LifeBuoy} label="Needs attention" value={num(pendingTotal)} note="Tickets, verification, reports" tone="dark" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Users by type">
          <div className="overflow-x-auto">
            <table data-users-table className="w-full min-w-[420px] text-sm">
              <thead>
                <tr className="text-left text-xs text-muted">
                  <th className="py-2 font-semibold">Type</th>
                  <th className="py-2 text-right font-semibold">Total</th>
                  <th className="py-2 text-right font-semibold">Today</th>
                  <th className="py-2 text-right font-semibold">This month</th>
                </tr>
              </thead>
              <tbody>
                {TYPES.map(({ key, label, icon: Icon }) => (
                  <tr key={key} className="border-t border-border">
                    <td className="py-2.5">
                      <span className="inline-flex items-center gap-2 font-medium">
                        <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
                        {label}
                      </span>
                    </td>
                    <td className="py-2.5 text-right font-semibold tabular-nums">{num(users.byType[key]?.total)}</td>
                    <td className="py-2.5 text-right tabular-nums">{num(users.byType[key]?.today)}</td>
                    <td className="py-2.5 text-right tabular-nums">{num(users.byType[key]?.month)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Needs attention">
          <ul className="flex flex-col gap-2">
            {[
              { icon: LifeBuoy, label: "Open support tickets", value: pending.tickets, key: "tickets", href: "/system-access/tickets" },
              { icon: BadgeCheck, label: "Verification waiting", value: pending.verifications, key: "verifications", href: "/system-access/verification" },
              { icon: Flag, label: "Reports to review", value: pending.reports, key: "reports", href: "/system-access/reports" },
            ].map(({ icon: Icon, label, value, key, href }) => (
              <li key={key} data-pending={key}>
                {(() => {
                  const body = (
                    <>
                      <span className="inline-flex items-center gap-2.5 text-sm font-medium">
                        <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
                        {label}
                      </span>
                      <span className={cn("rounded-full px-2.5 py-0.5 text-sm font-bold tabular-nums", value > 0 ? "bg-warning-soft text-warning-foreground" : "bg-success-soft text-success-foreground")}>{num(value)}</span>
                    </>
                  );
                  const classes = "flex items-center justify-between gap-3 rounded-xl bg-canvas px-4 py-3";
                  return href ? (
                    <Link href={href} className={cn(classes, "transition-colors hover:bg-primary-soft")}>
                      {body}
                    </Link>
                  ) : (
                    <div className={classes}>{body}</div>
                  );
                })()}
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Live posts">
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {[
              { icon: Home, label: "To-Let", value: live.toLet },
              { icon: BadgeDollarSign, label: "Buy & Sell", value: live.sale },
              { icon: Wrench, label: "Mistri jobs", value: live.jobs },
              { icon: Truck, label: "Trip requests", value: live.bookings },
              { icon: HardHat, label: "Build projects", value: live.builds },
            ].map(({ icon: Icon, label, value }) => (
              <li key={label} className="flex flex-col gap-1 rounded-xl bg-canvas p-3">
                <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
                <span className="text-xl font-bold tabular-nums">{num(value)}</span>
                <span className="text-xs text-muted">{label}</span>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Revenue this month by plan">
          {Object.keys(payments.byProduct).length === 0 ? (
            <p className="rounded-xl bg-canvas px-4 py-6 text-center text-sm text-muted">No payments yet this month.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {Object.entries(payments.byProduct).map(([product, { amount, count }]) => (
                <li key={product} className="flex items-center justify-between rounded-xl bg-canvas px-4 py-3 text-sm">
                  <span className="font-medium">{PRODUCTS[product] ?? product}</span>
                  <span className="tabular-nums">
                    <span className="font-bold">{money(amount)}</span>
                    <span className="text-muted"> · {num(count)}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Newest users">
          <ul className="flex flex-col divide-y divide-border">
            {view.recentUsers.map((user) => (
              <li key={user._id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{user.name}</span>
                  <span className="block truncate text-xs text-muted">{user.email}</span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block rounded-full bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary">{TYPE_LABELS[user.accountType] ?? user.accountType}</span>
                  <span className="mt-0.5 block text-xs text-muted">{timeText(user.createdAt)}</span>
                </span>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel
          title="Team activity"
          action={
            <Link href="/system-access/log" data-log-all className="text-sm font-semibold text-primary hover:underline">
              See all
            </Link>
          }
        >
          {view.recentLog.length === 0 ? (
            <p className="rounded-xl bg-canvas px-4 py-6 text-center text-sm text-muted">No activity yet.</p>
          ) : (
            <ul data-staff-log className="flex flex-col divide-y divide-border">
              {view.recentLog.map((entry) => (
                <li key={entry._id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <span className="min-w-0">
                    <span className="font-semibold">{entry.staffName}</span> <span className="text-muted">{entry.action === "login" ? "signed in" : entry.action}</span>
                    {entry.detail && <span className="block truncate text-xs text-muted">{entry.detail}</span>}
                  </span>
                  <span className="shrink-0 text-xs text-muted">{timeText(entry.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
