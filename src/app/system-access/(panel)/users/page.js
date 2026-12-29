"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Search, UserRound, Users } from "lucide-react";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { dateText } from "@/lib/staffBilling";
import { ACCOUNT_LABELS } from "@/lib/staffUsers";
import { useGetStaffUsersQuery } from "@/redux/api/staffApi";

const selectClass = "min-h-10 rounded-xl border border-border bg-surface px-3 text-sm font-medium";

// সব user — নাম/email/ফোন, ধরন, অবস্থা; নতুনরা আগে
const UserList = () => {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const query = { type: params.get("type") || "", status: params.get("status") || "", q: params.get("q") || "", page: params.get("page") || "1" };
  const [search, setSearch] = useState(query.q);
  const { data, isFetching } = useGetStaffUsersQuery(query);
  const view = data?.data;

  const go = (changes) => {
    const next = new URLSearchParams(params.toString());
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    if (!("page" in changes)) next.delete("page");
    router.push(`${pathname}?${next.toString()}`, { scroll: false });
  };

  return (
    <div data-staff-users className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Users</h1>
        <p className="text-sm text-muted">{view ? `${view.meta.total.toLocaleString("en-IN")} accounts` : "Everyone on Grihox"} — newest first.</p>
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
          <input data-user-search value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name, email or phone" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
        </form>
        <select aria-label="Account type" value={query.type} onChange={(e) => go({ type: e.target.value })} className={selectClass}>
          <option value="">Everyone</option>
          {Object.entries(ACCOUNT_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select aria-label="Status" value={query.status} onChange={(e) => go({ status: e.target.value })} className={selectClass}>
          <option value="">Any status</option>
          <option value="active">Active</option>
          <option value="deactivated">Deactivated</option>
          <option value="unverified">Email not verified</option>
        </select>
      </div>

      {!view ? (
        <Skeleton className="h-64 w-full rounded-2xl" />
      ) : view.rows.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl bg-surface px-4 py-14 text-center shadow-card ring-1 ring-border">
          <Users className="h-8 w-8 text-primary" aria-hidden="true" />
          <p className="font-semibold">No one found</p>
        </div>
      ) : (
        <ul className={cn("flex flex-col gap-2 transition-opacity", isFetching && "opacity-60")}>
          {view.rows.map((user) => (
            <li key={user.id}>
              <Link href={`/system-access/users/${user.id}`} data-user-row={user.id} className="flex items-center gap-3 rounded-2xl bg-surface p-4 shadow-card ring-1 ring-border transition hover:-translate-y-0.5 hover:shadow-lg">
                <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary sm:flex">
                  <UserRound className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <p className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-primary-soft px-2 py-0.5 font-semibold text-primary">{ACCOUNT_LABELS[user.accountType] ?? user.accountType}</span>
                    {!user.isActive && <span className="rounded-full bg-danger-soft px-2 py-0.5 font-semibold text-danger-foreground">Deactivated</span>}
                    {user.isActive && !user.isEmailVerified && <span className="rounded-full bg-warning-soft px-2 py-0.5 font-semibold text-warning-foreground">Email not verified</span>}
                  </p>
                  <p className="truncate text-sm font-semibold">
                    {user.name} <span className="font-normal text-muted">· {user.email}</span>
                  </p>
                </div>
                <span className="shrink-0 text-right text-xs text-muted">
                  <span className="block">{user.phone}</span>
                  <span className="block">Joined {dateText(user.createdAt)}</span>
                </span>
              </Link>
            </li>
          ))}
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

export default function StaffUsersPage() {
  return (
    <Suspense>
      <UserList />
    </Suspense>
  );
}
