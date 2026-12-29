"use client";

import Link from "next/link";
import { Inbox } from "lucide-react";
import { NeedIcon } from "@/components/engineer/LeadParts";
import ResponseBoard from "@/components/provider/ResponseBoard";
import { BUILD_NEEDS, START_WHEN, labelOfEn } from "@/lib/buildOptions";
import { useGetEngineerResponseBoardQuery, useHideEngineerResponsesMutation } from "@/redux/features/build/buildApi";

const TABS = [
  { value: "contacted", label: "Contacted" },
  { value: "waiting", label: "Pending" },
  { value: "hired", label: "Hired" },
  { value: "done", label: "Closed" },
];

const GREEN = "bg-success-soft text-success-foreground";
const MUTED = "bg-background text-muted";
// কোন অবস্থায় আছে — শেষ/বাদ ট্যাবে কেন শেষ, সেটাও
const statusOf = (row) => {
  if (row.tab === "contacted") return { label: "Contacted", tone: GREEN };
  if (row.tab === "waiting") return { label: "Pending", tone: "bg-primary-soft text-primary" };
  if (row.tab === "hired") return { label: "Hired", tone: "bg-success text-white" };
  if (row.myResponse?.status === "passed") return { label: "Someone else hired", tone: MUTED };
  if (row.myResponse?.status === "withdrawn") return { label: "Withdrawn", tone: MUTED };
  if (row.status === "closed") return { label: "Closed by client", tone: MUTED };
  return { label: "Expired", tone: MUTED };
};

// গ্রাহককে WhatsApp — গ্রাহক বাংলায় পড়েন, তাই বার্তা বাংলায়
const describe = (row) => ({
  id: row.myResponse?._id,
  leading: <NeedIcon need={row.need} size="sm" />,
  title: `${labelOfEn(BUILD_NEEDS, row.need) || row.needName}${row.floors ? ` · ${row.floors} ${row.floors === 1 ? "floor" : "floors"}` : ""}`,
  place: `${row.areaName}, ${row.district}`,
  extra: labelOfEn(START_WHEN, row.startWhen) ? `Start: ${labelOfEn(START_WHEN, row.startWhen)}` : "",
  contact: row.contactPhone ? { name: row.contactName, phone: row.contactPhone } : null,
  status: statusOf(row),
  href: `/engineer/posts/${row.code}`,
  message: `আসসালামু আলাইকুম, Grihox এ আপনার প্রকল্প দেখেছি — ${row.needName}, ${row.areaName}`,
});

const Kpi = ({ label, value, hint, isAccent }) => (
  <span data-response-kpi={label} className="flex min-w-0 flex-col gap-1 rounded-xl border border-sidebar-foreground/15 bg-sidebar-foreground/8 px-3 py-2.5">
    <span className="text-[11px] font-semibold tracking-wide text-sidebar-foreground/70 uppercase">{label}</span>
    <span className={isAccent ? "text-2xl leading-none font-bold text-sidebar-accent tabular-nums" : "text-2xl leading-none font-bold text-sidebar-foreground tabular-nums"}>{value}</span>
    <span className="truncate text-[11px] text-sidebar-foreground/65">{hint}</span>
  </span>
);

// উপরের সবুজ অংশ — শিরোনাম আর ৪টা সংখ্যা (ট্যাবের সংখ্যা আর শেষ ৯০ দিনের Win rate)
const Summary = ({ board }) => {
  const { counts = {}, summary } = board;
  return (
    <section data-response-summary className="relative isolate overflow-hidden rounded-2xl bg-linear-to-br from-sidebar via-sidebar to-sidebar-end p-4 shadow-card @xl:p-5">
      <div className="absolute -top-16 -right-10 -z-10 h-48 w-48 rounded-full bg-sidebar-accent/15 blur-3xl" aria-hidden="true" />
      <h1 className="text-xl font-bold text-sidebar-foreground @xl:text-2xl">My Responses</h1>
      <p className="mt-0.5 max-w-2xl text-sm text-sidebar-foreground/75">Projects you showed interest in — when a client contacts you, their name and number appear here.</p>
      <div className="mt-4 grid grid-cols-2 gap-2 @2xl:grid-cols-4">
        <Kpi label="Pending" value={counts.waiting ?? 0} hint="Waiting for the client" />
        <Kpi label="Contacted" value={counts.contacted ?? 0} hint="Call them now" isAccent={(counts.contacted ?? 0) > 0} />
        <Kpi label="Hired" value={counts.hired ?? 0} hint="Projects you won" />
        <Kpi label="Win rate" value={summary?.winRate === null || summary?.winRate === undefined ? "—" : `${summary.winRate}%`} hint={summary?.winRate === null || summary?.winRate === undefined ? "Shown after 5 responses" : `${summary.hired} of ${summary.responded} in ${summary.days} days`} />
      </div>
    </section>
  );
};

// আমার সাড়া — উপরে সংখ্যা, তারপর অবস্থা ধরে ট্যাব, খোঁজা, filter, পাতা; শেষ হওয়াগুলো তালিকা থেকে সরানো
const EngineerResponsesPage = () => (
  <div className="@container flex flex-col gap-4">
    <ResponseBoard
      tabs={TABS}
      useBoard={useGetEngineerResponseBoardQuery}
      useHide={useHideEngineerResponsesMutation}
      header={(board) => <Summary board={board} />}
      filter={{ param: "need", label: "All project types", options: BUILD_NEEDS.map(({ value, labelEn }) => ({ value, label: labelEn })) }}
      describe={describe}
      searchPlaceholder="Area, district or client name"
      emptyText={{ contacted: "Clients who contact you will show up here.", waiting: "Respond to matching projects from New Leads.", hired: "Projects you win will stay here.", done: "Closed responses stay here and clear themselves after 90 days." }}
      emptyAction={
        <Link href="/engineer/posts" className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">
          <Inbox className="h-4 w-4" aria-hidden="true" />
          Go to New Leads
        </Link>
      }
      doneHint="Closed responses clear themselves after 90 days. You can remove them now — only from your own list."
    />
  </div>
);

export default EngineerResponsesPage;
