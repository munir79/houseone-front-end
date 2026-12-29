"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Crown, Inbox, Search } from "lucide-react";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { useGetStaffTicketsQuery } from "@/redux/api/staffApi";
import { ACCOUNT_LABELS, CATEGORY_LABELS, STATUS_TONES, waitingText } from "@/lib/staffTickets";

const TABS = [
  { key: "waiting", label: "Waiting" },
  { key: "replied", label: "Replied" },
  { key: "closed", label: "Closed" },
  { key: "all", label: "All" },
];
const selectClass = "min-h-10 rounded-xl border border-border bg-surface px-3 text-sm font-medium";

// দলের ticket তালিকা — tab, ধরন, কে, Pro, খোঁজা; অপেক্ষার tab এ Pro আগে তারপর পুরনো আগে
const TicketList = () => {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const query = { tab: params.get("tab") || "waiting", category: params.get("category") || "", accountType: params.get("accountType") || "", priority: params.get("priority") || "", q: params.get("q") || "", page: params.get("page") || "1" };
  const [search, setSearch] = useState(query.q);
  const { data, isFetching } = useGetStaffTicketsQuery(query, { pollingInterval: 60000 });
  const view = data?.data;

  const go = (changes) => {
    const next = new URLSearchParams(params.toString());
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    if (!("page" in changes)) next.delete("page");
    router.push(`${pathname}?${next.toString()}`, { scroll: false });
  };

  return (
    <div data-staff-tickets className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Support tickets</h1>
        <p className="text-sm text-muted">Pro and trial users first, then whoever has waited longest.</p>
      </div>

      <div role="tablist" className="flex flex-wrap gap-1 rounded-2xl bg-surface p-1 shadow-card ring-1 ring-border sm:w-fit">
        {TABS.map(({ key, label }) => (
          <button key={key} type="button" role="tab" aria-selected={query.tab === key} data-ticket-tab={key} onClick={() => go({ tab: key === "waiting" ? "" : key })} className={cn("inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors sm:flex-none", query.tab === key ? "bg-primary text-primary-foreground" : "text-muted hover:bg-primary-soft hover:text-foreground")}>
            {label}
            <span className={cn("rounded-full px-1.5 text-xs tabular-nums", query.tab === key ? "bg-primary-foreground/20" : "bg-canvas")}>{view?.counts?.[key] ?? "–"}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            go({ q: search.trim() });
          }}
          className="flex min-h-10 min-w-0 flex-1 items-center gap-2 rounded-xl border border-border bg-surface px-3 sm:max-w-sm"
        >
          <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
          <input data-ticket-search value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Code, name or email" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
        </form>
        <select aria-label="Category" value={query.category} onChange={(e) => go({ category: e.target.value })} className={selectClass}>
          <option value="">All topics</option>
          {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select aria-label="From" value={query.accountType} onChange={(e) => go({ accountType: e.target.value })} className={selectClass}>
          <option value="">Everyone</option>
          {Object.entries(ACCOUNT_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <label className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border bg-surface px-3 text-sm font-medium">
          <input type="checkbox" checked={query.priority === "1"} onChange={(e) => go({ priority: e.target.checked ? "1" : "" })} className="h-4 w-4 accent-primary" />
          Pro & trial only
        </label>
      </div>

      {!view ? (
        <Skeleton className="h-64 w-full rounded-2xl" />
      ) : view.tickets.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl bg-surface px-4 py-14 text-center shadow-card ring-1 ring-border">
          <Inbox className="h-8 w-8 text-primary" aria-hidden="true" />
          <p className="font-semibold">{query.tab === "waiting" ? "Nothing waiting — all caught up" : "No tickets here"}</p>
        </div>
      ) : (
        <ul data-ticket-rows className={cn("flex flex-col gap-2 transition-opacity", isFetching && "opacity-60")}>
          {view.tickets.map((ticket) => {
            const waiting = waitingText(ticket.waitingSince);
            return (
              <li key={ticket.code}>
                <Link href={`/system-access/tickets/${ticket.code}`} data-ticket-row={ticket.code} className="flex flex-col gap-2 rounded-2xl bg-surface p-4 shadow-card ring-1 ring-border transition hover:-translate-y-0.5 hover:shadow-lg sm:flex-row sm:items-center sm:gap-4">
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <p className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-primary">{ticket.code}</span>
                      <span className={cn("rounded-full px-2 py-0.5 font-semibold", STATUS_TONES[ticket.status])}>{ticket.status === "open" ? "waiting" : ticket.status}</span>
                      <span className="rounded-full bg-canvas px-2 py-0.5 font-semibold text-muted">{CATEGORY_LABELS[ticket.category]}</span>
                      <span className="rounded-full bg-canvas px-2 py-0.5 font-semibold text-muted">{ACCOUNT_LABELS[ticket.accountType] ?? ticket.accountType}</span>
                      {ticket.isPriority && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 font-bold text-accent-foreground">
                          <Crown className="h-3 w-3" aria-hidden="true" />
                          Priority
                        </span>
                      )}
                    </p>
                    <p className="truncate text-sm font-semibold">
                      {ticket.user?.name ?? "Deleted user"} <span className="font-normal text-muted">· {ticket.user?.email}</span>
                    </p>
                    <p className="line-clamp-1 text-sm text-muted">{ticket.preview}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end sm:gap-1">
                    {waiting ? <span className={cn("rounded-full px-2.5 py-1 text-xs font-bold", waiting.late ? "bg-danger-soft text-danger-foreground" : "bg-warning-soft text-warning-foreground")}>{waiting.text}</span> : <span className="text-xs text-muted">{new Date(ticket.lastActivityAt).toLocaleDateString("en-GB")}</span>}
                    <span className="text-xs text-muted">{ticket.messages} {ticket.messages === 1 ? "message" : "messages"}</span>
                  </div>
                </Link>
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

export default function StaffTicketsPage() {
  return (
    <Suspense>
      <TicketList />
    </Suspense>
  );
}
