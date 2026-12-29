"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarClock, CheckCircle2, ContactRound, Lock, MessageCircle, Phone, PhoneCall, Plus } from "lucide-react";
import { toast } from "sonner";
import SourceBars from "@/components/engineer/SourceBars";
import { ClientDetail, ClientForm, ClientStatus, FollowUpDoneModal, STATUSES, followUpText, initialsOf } from "@/components/engineer/ClientParts";
import { dayLabel } from "@/components/provider/DailyBars";
import PageNav from "@/components/provider/PageNav";
import SearchBox from "@/components/provider/SearchBox";
import Drawer from "@/components/ui/Drawer";
import Skeleton from "@/components/ui/Skeleton";
import { BUILD_NEEDS, labelOfEn } from "@/lib/buildOptions";
import { cn } from "@/lib/cn";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { whatsappLink } from "@/lib/mistriOptions";
import { useGetEngineerClientsQuery, useGetEngineerStatsQuery } from "@/redux/features/engineer/engineerApi";

const Kpi = ({ label, value, isAlert = false }) => (
  <span className="flex min-w-0 flex-col rounded-xl border border-sidebar-foreground/15 bg-sidebar-foreground/8 px-3 py-2.5">
    <span className="truncate text-[11px] font-semibold tracking-wide text-sidebar-foreground/70 uppercase">{label}</span>
    <span className="flex items-center gap-1.5 text-2xl leading-tight font-bold text-sidebar-foreground tabular-nums">
      {value}
      {isAlert && value > 0 && <span className="h-2 w-2 rounded-full bg-warning" aria-hidden="true" />}
    </span>
  </span>
);

// আজকের ফোন — এক চাপে Call / WhatsApp, তারপর "Done"
const TodayRow = ({ client, now, onOpen, onDone }) => {
  const follow = followUpText(client.followUpAt, now);
  return (
    <li data-today={client.name} className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-3 @xl:flex-row @xl:items-center">
      <button type="button" onClick={() => onOpen(client)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-warning-soft text-sm font-bold text-warning-foreground">{initialsOf(client.name)}</span>
        <span className="min-w-0">
          <span className="block truncate font-bold">{client.name}</span>
          <span className="block truncate text-xs text-muted">{[labelOfEn(BUILD_NEEDS, client.need), client.areaName].filter(Boolean).join(" · ") || client.phone}</span>
        </span>
        <span className={cn("ml-auto shrink-0 text-xs font-semibold", follow?.tone === "danger" ? "text-danger" : "text-warning-foreground")}>{follow?.text}</span>
      </button>
      <div className="flex gap-2">
        <a href={`tel:${client.phone}`} aria-label={`Call ${client.name}`} className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground hover:bg-primary-hover @xl:flex-none">
          <Phone className="h-4 w-4" aria-hidden="true" />
          Call
        </a>
        <a href={whatsappLink(client.phone, `আসসালামু আলাইকুম ${client.name},`)} target="_blank" rel="noreferrer" aria-label={`WhatsApp ${client.name}`} className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-primary/30 bg-primary-soft text-primary hover:border-primary">
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
        </a>
        <button type="button" data-today-done onClick={() => onDone(client)} className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-success/40 bg-success-soft px-3 text-sm font-semibold text-success-foreground hover:border-success">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          Done
        </button>
      </div>
    </li>
  );
};

// তালিকার এক সারি
const ClientRow = ({ client, now, onOpen }) => {
  const follow = followUpText(client.followUpAt, now);
  const isOpen = client.status !== "won" && client.status !== "lost";
  return (
    <li>
      <button type="button" data-client={client.name} onClick={() => onOpen(client)} className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-primary-soft/40">
        <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold", client.status === "won" ? "bg-success-soft text-success-foreground" : "bg-primary-soft text-primary")}>{initialsOf(client.name)}</span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-bold wrap-break-word">{client.name}</span>
            <ClientStatus status={client.status} />
            {client.source === "lead" && <span className="rounded bg-accent/25 px-1.5 py-0.5 text-[11px] font-bold text-primary">Lead</span>}
          </span>
          <span className="block truncate text-sm text-muted">{[labelOfEn(BUILD_NEEDS, client.need), [client.areaName, client.district].filter(Boolean).join(", ")].filter(Boolean).join(" · ") || client.phone}</span>
          {client.lastNote && <span className="block truncate text-xs text-muted italic">&ldquo;{client.lastNote}&rdquo;</span>}
        </span>
        {isOpen && follow && (
          <span className={cn("flex shrink-0 items-center gap-1 text-xs font-semibold", follow.tone === "danger" ? "text-danger" : follow.tone === "warning" ? "text-warning-foreground" : "text-muted")}>
            <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
            {follow.text}
          </span>
        )}
      </button>
    </li>
  );
};

// নিচে — কবে কতজন নম্বর দেখেছেন (আগের পাতার হিসাব, ছোট করে)
const NumberViews = () => {
  const { data } = useGetEngineerStatsQuery(undefined, { refetchOnMountOrArgChange: 60 });
  const stats = data?.data;
  if (!stats) return null;
  const days = stats.days.filter((row) => row.reveals > 0).reverse().slice(0, 10);
  return (
    <section data-number-views className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 font-bold">
            <PhoneCall className="h-4 w-4 text-primary" aria-hidden="true" />
            Number views
          </h2>
          <p className="text-sm text-muted">People who saw your number from your public page in the last 30 days. They don&apos;t log in, so names aren&apos;t shown — add them above when they call.</p>
        </div>
        <span className="shrink-0 text-right">
          <span className="block text-2xl font-bold tabular-nums">{stats.totals.reveals}</span>
          <span className="block text-[11px] text-muted">
            {stats.totals.calls} calls · {stats.totals.whatsapps} WhatsApp
          </span>
        </span>
      </div>
      {stats.totals.reveals > 0 && stats.sources && (
        <div className="flex flex-col gap-2 border-t border-border pt-3">
          <p className="text-xs font-semibold tracking-wide text-muted uppercase">Where they saw your number</p>
          <SourceBars sources={stats.sources} />
        </div>
      )}
      {days.length > 0 && (
        <ul className="flex flex-wrap gap-1.5">
          {days.map((row) => (
            <li key={row.day} className="rounded-lg bg-background px-2.5 py-1 text-xs">
              <span className="font-semibold">{dayLabel(row.day, "en")}</span> <span className="text-muted tabular-nums">· {row.reveals}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

// Clients — নিজের গ্রাহকের খাতা: আজকের ফোন, অবস্থা ধরে তালিকা, খোঁজা; চাপলে পাশে বিস্তারিত
const EngineerClientsPage = () => {
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [searchKey, setSearchKey] = useState(0);
  const [now] = useState(() => Date.now());
  const { data, isLoading, isFetching, error } = useGetEngineerClientsQuery({ ...(status ? { status } : {}), ...(q ? { q } : {}), page }, { refetchOnMountOrArgChange: 30 });
  const [opened, setOpened] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [doneFor, setDoneFor] = useState(null);
  const book = data?.data;

  if (isLoading) return <Skeleton className="h-72 w-full" />;
  if (error || !book) return <p className="text-sm text-danger">{getErrorMessage(error, "Could not load clients.")}</p>;
  const isFull = book.limit !== null && book.counts.all >= book.limit;

  // একই নম্বর আগে থেকে — সেই গ্রাহক খুঁজে দেখানো
  const showDuplicate = (phone, message) => {
    setIsAdding(false);
    setStatus("");
    setQ(phone);
    setPage(1);
    setSearchKey((key) => key + 1);
    toast(message);
  };

  return (
    <div data-clients className="@container flex flex-col gap-4">
      <section className="relative isolate overflow-hidden rounded-2xl bg-linear-to-br from-sidebar via-sidebar to-sidebar-end p-4 shadow-card @xl:p-5">
        <div className="absolute -top-16 -right-10 -z-10 h-48 w-48 rounded-full bg-sidebar-accent/15 blur-3xl" aria-hidden="true" />
        <div className="flex flex-col gap-3 @2xl:flex-row @2xl:items-start @2xl:justify-between">
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-sidebar-foreground @xl:text-2xl">Clients</h1>
            <p className="mt-0.5 max-w-xl text-sm text-sidebar-foreground/75">Everyone who called you or contacted you from a lead — what you talked about and when to call back. Only you see this.</p>
          </div>
          <div className="flex shrink-0 flex-col gap-1.5 @2xl:items-end">
            <button type="button" data-client-add disabled={isFull} onClick={() => setIsAdding(true)} className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg bg-sidebar-accent px-4 text-sm font-bold whitespace-nowrap text-sidebar transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add client
            </button>
            <span data-client-plan className="text-xs text-sidebar-foreground/70">
              {book.limit === null ? "Pro: unlimited clients" : `Free plan: ${Math.min(book.counts.all, book.limit)} / ${book.limit} clients`}
            </span>
          </div>
        </div>
        <div data-client-kpis className="mt-4 grid grid-cols-2 gap-2 @2xl:grid-cols-4">
          <Kpi label="Call today" value={book.summary.todayFollowUps} isAlert />
          <Kpi label="New this month" value={book.summary.newThisMonth} />
          <Kpi label="Won this month" value={book.summary.wonThisMonth} />
          <Kpi label="Win rate" value={book.summary.winRate === null ? "—" : `${book.summary.winRate}%`} />
        </div>
      </section>

      {isFull && (
        <p data-client-upgrade className="flex items-start gap-2 rounded-xl border border-warning/30 bg-warning-soft/70 px-3 py-2.5 text-sm text-warning-foreground">
          <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Free plan keeps {book.limit} clients. Delete old ones or{" "}
            <Link href="/engineer/plan" className="font-semibold underline">
              upgrade for unlimited
            </Link>
            . Clients from leads are still added.
          </span>
        </p>
      )}

      {book.today.length > 0 && (
        <section data-client-today className="flex flex-col gap-2 rounded-2xl border border-warning/30 bg-linear-to-br from-warning-soft/60 to-surface p-4 shadow-card">
          <h2 className="flex items-center gap-2 font-bold">
            <CalendarClock className="h-4.5 w-4.5 text-warning" aria-hidden="true" />
            Call today ({book.summary.todayFollowUps})
          </h2>
          <ul className="flex flex-col gap-2">
            {book.today.map((client) => (
              <TodayRow key={client._id} client={client} now={now} onOpen={setOpened} onDone={setDoneFor} />
            ))}
          </ul>
        </section>
      )}

      {book.counts.all === 0 ? (
        <section data-clients-empty className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-surface px-4 py-10 text-center shadow-card">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <ContactRound className="h-8 w-8" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-bold">Your client book is empty</h2>
            <p className="mt-1 max-w-md text-sm text-muted">When a client contacts you from a lead, they appear here on their own. Add people who call you directly, set a follow-up date and you will be reminded that morning.</p>
          </div>
          <button type="button" onClick={() => setIsAdding(true)} className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add your first client
          </button>
        </section>
      ) : (
        <section className="flex flex-col gap-3">
          {/* অবস্থা — সংখ্যাসহ pill */}
          <div role="group" aria-label="Status" className="flex flex-wrap gap-2">
            {[{ value: "", label: "All", count: book.counts.all }, ...STATUSES.map(({ value, label }) => ({ value, label, count: book.counts[value] }))].map(({ value, label, count }) => (
              <button
                key={value || "all"}
                type="button"
                data-client-filter={value || "all"}
                aria-pressed={status === value}
                onClick={() => {
                  setStatus(value);
                  setPage(1);
                }}
                className={cn("inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm font-semibold transition-colors", status === value ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface text-muted hover:text-foreground")}
              >
                {label}
                <span className={cn("text-xs tabular-nums", status === value ? "opacity-90" : "text-muted")}>{count}</span>
              </button>
            ))}
          </div>
          <SearchBox
            key={searchKey}
            data-client-search
            label="Search"
            placeholder="Name, phone or area"
            initialValue={q}
            onSearch={(text) => {
              setQ(text);
              setPage(1);
            }}
          />
          {book.clients.length === 0 ? (
            <p className="rounded-xl bg-surface px-4 py-8 text-center text-sm text-muted shadow-card">No clients match.</p>
          ) : (
            <ul data-client-list className={cn("divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface shadow-card", isFetching && "opacity-70")}>
              {book.clients.map((client) => (
                <ClientRow key={client._id} client={client} now={now} onOpen={setOpened} />
              ))}
            </ul>
          )}
          <PageNav page={page} pages={book.pages} onChange={setPage} lang="en" />
        </section>
      )}

      <NumberViews />

      {isAdding && (
        <Drawer title="Add client" subtitle="Someone who called you or you met" size="md" onClose={() => setIsAdding(false)}>
          <ClientForm now={now} onDuplicate={showDuplicate} />
        </Drawer>
      )}
      {opened && (
        <Drawer title={opened.name} subtitle="Client" size="md" onClose={() => setOpened(null)}>
          <ClientDetail id={opened._id} now={now} />
        </Drawer>
      )}
      {doneFor && <FollowUpDoneModal client={doneFor} now={now} onClose={() => setDoneFor(null)} />}
    </div>
  );
};

export default EngineerClientsPage;
