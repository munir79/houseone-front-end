"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ExternalLink, ScrollText, Search, X } from "lucide-react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { useGetStaffLogFiltersQuery, useGetStaffLogQuery } from "@/redux/api/staffApi";

const EMPTY = { staff: "", area: "", from: "", to: "", q: "" };
const AREA_STYLES = {
  signin: "bg-canvas text-muted",
  tickets: "bg-info-soft text-info-foreground",
  reports: "bg-danger-soft text-danger-foreground",
  verification: "bg-success-soft text-success-foreground",
  billing: "bg-warning-soft text-warning-foreground",
  users: "bg-primary-soft text-primary",
  workTypes: "bg-primary-soft text-primary",
  other: "bg-canvas text-muted",
};
const ACTION_TEXT = { login: "signed in" };
const REPORT_TARGETS = ["listing", "sale"];

// কাজটা কোথায় হয়েছিল — সেই পাতার link (যেখানে আছে)
const targetLink = (row) => {
  const { targetType, targetId, detail } = row;
  if (targetType === "User" && targetId) return `/system-access/users/${targetId}`;
  if (targetType === "SupportTicket" && detail) return `/system-access/tickets/${encodeURIComponent(detail)}`;
  if (targetType === "Verification" && targetId) return `/system-access/verification/${targetId}`;
  if (targetType === "MistriWorkType") return "/system-access/work-types";
  if (["BillingPayment", "BillingSetting", "Subscription"].includes(targetType)) return "/system-access/billing";
  if (REPORT_TARGETS.includes(targetType) || /(Profile|Review)$/.test(targetType)) return "/system-access/reports";
  return null;
};

// বাংলাদেশের সময়ে দিন আর ঘণ্টা
const BD = { timeZone: "Asia/Dhaka" };
const dayKey = (value) => new Date(value).toLocaleDateString("en-CA", BD);
const dayLabel = (key, todayKey, yesterdayKey) => (key === todayKey ? "Today" : key === yesterdayKey ? "Yesterday" : new Date(`${key}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" }));
const clock = (value) => new Date(value).toLocaleTimeString("en-GB", { ...BD, hour: "2-digit", minute: "2-digit" });

// দলের প্রত্যেকের সব কাজ — কে, কী, কখন; ১ বছর পর নিজে থেকে মুছে যায়
export default function StaffLogPage() {
  const [form, setForm] = useState(EMPTY);
  const [applied, setApplied] = useState(EMPTY);
  const [page, setPage] = useState(1);
  const [today] = useState(() => {
    const now = Date.now();
    return { today: dayKey(now), yesterday: dayKey(now - 24 * 60 * 60 * 1000) };
  });
  const { data: filterData } = useGetStaffLogFiltersQuery();
  const params = Object.fromEntries(Object.entries({ ...applied, page }).filter(([, value]) => value !== "" && value !== 1));
  const { data, isLoading, isFetching, error } = useGetStaffLogQuery(params);
  const result = data?.data;
  const rows = result?.rows ?? [];
  const filters = filterData?.data;
  const isFiltered = Object.values(applied).some(Boolean);

  const apply = (next) => {
    setApplied(next);
    setPage(1);
  };
  const change = (key) => (event) => {
    const next = { ...form, [key]: event.target.value };
    setForm(next);
    // খোঁজার লেখা ছাড়া বাকি filter বাছলেই চলে
    if (key !== "q") apply({ ...next, q: applied.q });
  };
  const submitSearch = (event) => {
    event.preventDefault();
    apply(form);
  };
  const clear = () => {
    setForm(EMPTY);
    apply(EMPTY);
  };

  // দিন ধরে ভাগ
  const groups = [];
  for (const row of rows) {
    const key = dayKey(row.createdAt);
    if (groups.at(-1)?.key !== key) groups.push({ key, rows: [] });
    groups.at(-1).rows.push(row);
  }
  const firstShown = result ? (result.page - 1) * result.pageSize + 1 : 0;
  const lastShown = result ? firstShown + rows.length - 1 : 0;

  return (
    <div data-staff-log-page className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Activity log</h1>
        <p className="text-sm text-muted">Everything the Grihox team does here. Entries are deleted automatically after one year.</p>
      </div>

      <section className="grid grid-cols-2 gap-3 rounded-2xl bg-surface p-4 shadow-card ring-1 ring-border lg:grid-cols-4">
        <Select id="logStaff" label="Team member" className="min-w-0 col-span-2 sm:col-span-1" compact value={form.staff} onChange={change("staff")} placeholder="Everyone" options={(filters?.staff ?? []).map((member) => ({ value: String(member.id), label: `${member.name}${member.isActive ? "" : " (inactive)"}` }))} />
        <Select id="logArea" label="Area" className="min-w-0 col-span-2 sm:col-span-1" compact value={form.area} onChange={change("area")} placeholder="All areas" options={(filters?.areas ?? []).map(({ key, label }) => ({ value: key, label }))} />
        <Input id="logFrom" type="date" label="From" className="min-w-0 col-span-2 sm:col-span-1" compact value={form.from} max={form.to || undefined} onChange={change("from")} />
        <Input id="logTo" type="date" label="To" className="min-w-0 col-span-2 sm:col-span-1" compact value={form.to} min={form.from || undefined} onChange={change("to")} />
        <form onSubmit={submitSearch} className="col-span-2 flex items-end gap-2 lg:col-span-4">
          <Input id="logSearch" label="Search details" compact placeholder="Ticket code, name, reason…" value={form.q} onChange={change("q")} className="min-w-0 flex-1" />
          <Button type="submit" data-log-search className="md:min-h-9">
            <Search className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Search</span>
          </Button>
          {isFiltered && (
            <Button type="button" variant="secondary" data-log-clear onClick={clear} className="md:min-h-9">
              <X className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Clear</span>
            </Button>
          )}
        </form>
      </section>

      {error ? (
        <p role="alert" className="rounded-2xl bg-danger-soft px-4 py-3 text-sm text-danger-foreground">
          {error.data?.message ?? "Couldn't load the activity log."}
        </p>
      ) : isLoading ? (
        <Skeleton className="h-96 w-full rounded-2xl" />
      ) : rows.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl bg-surface px-4 py-14 text-center shadow-card ring-1 ring-border">
          <ScrollText className="h-8 w-8 text-primary" aria-hidden="true" />
          <p className="font-semibold">{isFiltered ? "Nothing matches these filters" : "No activity yet"}</p>
        </div>
      ) : (
        <div className={cn("flex flex-col gap-4 transition-opacity", isFetching && "opacity-60")}>
          {groups.map((group) => (
            <section key={group.key} data-log-day={group.key} className="flex min-w-0 flex-col rounded-2xl bg-surface shadow-card ring-1 ring-border">
              <h2 className="border-b border-border px-4 py-2.5 text-sm font-bold">{dayLabel(group.key, today.today, today.yesterday)}</h2>
              <ul className="flex flex-col divide-y divide-border">
                {group.rows.map((row) => {
                  const href = targetLink(row);
                  return (
                    <li key={row.id} data-log-row={row.id} className="flex min-w-0 gap-3 px-4 py-3 text-sm">
                      <span className="w-11 shrink-0 pt-0.5 text-xs font-semibold text-muted tabular-nums">{clock(row.createdAt)}</span>
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
                          <span className="font-semibold">{row.staffName || "Former member"}</span>
                          <span className="text-muted">{ACTION_TEXT[row.action] ?? row.action}</span>
                          <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", AREA_STYLES[row.area] ?? AREA_STYLES.other)}>{filters?.areas.find(({ key }) => key === row.area)?.label ?? "Other"}</span>
                        </p>
                        {row.detail && <p className="text-xs wrap-anywhere text-muted">{row.detail}</p>}
                        {row.ip && <p className="text-xs text-muted">IP {row.ip}</p>}
                      </div>
                      {href && (
                        <Link href={href} data-log-link className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary hover:bg-border" aria-label="Open">
                          <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p data-log-count className="text-sm text-muted">
              {firstShown}–{lastShown} of {result.total}
            </p>
            <div className="flex gap-2">
              <Button variant="secondary" data-log-prev disabled={page <= 1 || isFetching} onClick={() => setPage((value) => value - 1)}>
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                Newer
              </Button>
              <Button variant="secondary" data-log-next disabled={!result.hasMore || isFetching} onClick={() => setPage((value) => value + 1)}>
                Older
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
