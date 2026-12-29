"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { BadgeCheck, CalendarClock, ChevronLeft, ChevronRight, FileText, Search } from "lucide-react";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { PORTAL_LABELS, VERIFY_STATUS, dateText, isPast } from "@/lib/staffVerify";
import { waitingText } from "@/lib/staffTickets";
import { useGetStaffVerificationsQuery } from "@/redux/api/staffApi";

const TABS = [
  { key: "waiting", label: "Waiting" },
  { key: "verified", label: "Verified" },
  { key: "rejected", label: "Sent back" },
  { key: "expired", label: "Expired" },
];
const selectClass = "min-h-10 rounded-xl border border-border bg-surface px-3 text-sm font-medium";

// কাগজ যাচাইয়ের তালিকা — অপেক্ষায় আগে জমা আগে; portal, কাগজের ধরন, খোঁজা
const VerificationList = () => {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const query = { tab: params.get("tab") || "waiting", portal: params.get("portal") || "", doc: params.get("doc") || "", q: params.get("q") || "", page: params.get("page") || "1" };
  const [search, setSearch] = useState(query.q);
  const { data, isFetching } = useGetStaffVerificationsQuery(query, { pollingInterval: 60000 });
  const view = data?.data;

  const go = (changes) => {
    const next = new URLSearchParams(params.toString());
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    if (!("page" in changes)) next.delete("page");
    router.push(`${pathname}?${next.toString()}`, { scroll: false });
  };

  return (
    <div data-staff-verification className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Verification</h1>
        <p className="text-sm text-muted">Oldest first. NID and one work document together give the ✓ Verified badge.</p>
      </div>

      <div role="tablist" className="grid grid-cols-2 gap-1 rounded-2xl bg-surface p-1 shadow-card ring-1 ring-border sm:flex sm:w-fit">
        {TABS.map(({ key, label }) => (
          <button key={key} type="button" role="tab" aria-selected={query.tab === key} data-verify-tab={key} onClick={() => go({ tab: key === "waiting" ? "" : key })} className={cn("inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors", query.tab === key ? "bg-primary text-primary-foreground" : "text-muted hover:bg-primary-soft hover:text-foreground")}>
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
          className="flex min-h-10 min-w-0 flex-1 basis-full items-center gap-2 rounded-xl border border-border bg-surface px-3 sm:max-w-sm sm:basis-auto"
        >
          <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
          <input data-verify-search value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name, email or phone" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
        </form>
        <select aria-label="Portal" value={query.portal} onChange={(e) => go({ portal: e.target.value })} className={selectClass}>
          <option value="">All portals</option>
          {Object.entries(PORTAL_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select aria-label="Document" value={query.doc} onChange={(e) => go({ doc: e.target.value })} className={selectClass}>
          <option value="">All documents</option>
          {(view?.docs ?? []).map(({ key, name }) => (
            <option key={key} value={key}>
              {name}
            </option>
          ))}
        </select>
      </div>

      {!view ? (
        <Skeleton className="h-64 w-full rounded-2xl" />
      ) : view.rows.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl bg-surface px-4 py-14 text-center shadow-card ring-1 ring-border">
          <BadgeCheck className="h-8 w-8 text-primary" aria-hidden="true" />
          <p className="font-semibold">{query.tab === "waiting" ? "Nothing waiting — all checked" : "Nothing here"}</p>
        </div>
      ) : (
        <ul className={cn("flex flex-col gap-2 transition-opacity", isFetching && "opacity-60")}>
          {view.rows.map((row) => {
            const waiting = row.status === "pending" ? waitingText(row.submittedAt) : null;
            const expired = isPast(row.expiresAt);
            return (
              <li key={row.id}>
                <Link href={`/system-access/verification/${row.id}`} data-verify-row={row.id} className="flex flex-col gap-2 rounded-2xl bg-surface p-4 shadow-card ring-1 ring-border transition hover:-translate-y-0.5 hover:shadow-lg sm:flex-row sm:items-center sm:gap-4">
                  <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary sm:flex">
                    <FileText className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <p className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-bold text-foreground">{row.docName}</span>
                      <span className="rounded-full bg-primary-soft px-2 py-0.5 font-semibold text-primary">{row.portalLabel}</span>
                      <span className={cn("rounded-full px-2 py-0.5 font-semibold", VERIFY_STATUS[row.status]?.tone)}>{VERIFY_STATUS[row.status]?.label}</span>
                      {row.expiresAt && (
                        <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold", expired ? "bg-danger-soft text-danger-foreground" : row.expiresSoon ? "bg-warning-soft text-warning-foreground" : "bg-canvas text-muted")}>
                          <CalendarClock className="h-3 w-3" aria-hidden="true" />
                          {expired ? "Expired" : "Expires"} {dateText(row.expiresAt)}
                        </span>
                      )}
                    </p>
                    <p className="truncate text-sm font-semibold">
                      {row.profileName || row.user?.name || "Deleted user"} <span className="font-normal text-muted">· {row.user?.email}</span>
                    </p>
                    {row.status === "rejected" && row.reason && <p className="line-clamp-1 text-xs text-muted">Reason: {row.reason}</p>}
                  </div>
                  <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end sm:gap-1">
                    {waiting ? <span className={cn("rounded-full px-2.5 py-1 text-xs font-bold", waiting.late ? "bg-danger-soft text-danger-foreground" : "bg-warning-soft text-warning-foreground")}>{waiting.text}</span> : <span className="text-xs text-muted">{dateText(row.reviewedAt)}</span>}
                    <span className="text-xs text-muted">
                      {row.fileCount} {row.fileCount === 1 ? "file" : "files"}
                      {row.last4 && ` · ••••${row.last4}`}
                    </span>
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

export default function StaffVerificationPage() {
  return (
    <Suspense>
      <VerificationList />
    </Suspense>
  );
}
