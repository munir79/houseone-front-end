"use client";

import { CheckCircle2, Star } from "lucide-react";
import ResponseBoard from "@/components/provider/ResponseBoard";
import { cn } from "@/lib/cn";
import { MAX_RESPONSES, comeText, whenText } from "@/lib/jobOptions";
import { whatsappLink } from "@/lib/mistriOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useGetMistriResponseBoardQuery, useHideMistriResponsesMutation } from "@/redux/features/job/jobApi";
import { useGetMistriDashboardQuery, useGetMyMistriProfileQuery } from "@/redux/features/mistri/mistriApi";

const TABS = [
  { value: "contacted", label: "যোগাযোগ হয়েছে" },
  { value: "waiting", label: "অপেক্ষায়" },
  { value: "hired", label: "কাজ পেয়েছি" },
  { value: "done", label: "শেষ / বাদ" },
];
const HOUR_MS = 60 * 60 * 1000;

const GREEN = "bg-success-soft text-success-foreground";
const MUTED = "bg-background text-muted";
const statusOf = (row) => {
  if (row.tab === "contacted") return { label: row.when === "today" ? "যোগাযোগ হয়েছে · আজই" : "যোগাযোগ হয়েছে", tone: row.when === "today" ? "bg-danger-soft text-danger-foreground" : GREEN };
  if (row.tab === "waiting") return { label: "অপেক্ষায়", tone: "bg-primary-soft text-primary" };
  if (row.tab === "hired") return { label: "কাজ পেয়েছি", tone: "bg-success text-white" };
  if (row.myResponse?.status === "passed") return { label: "অন্যজন পেয়েছেন", tone: MUTED };
  if (row.myResponse?.status === "withdrawn") return { label: "তুলে নিয়েছেন", tone: MUTED };
  if (row.status === "closed") return { label: "গ্রাহক বন্ধ করেছেন", tone: MUTED };
  return { label: "মেয়াদ শেষ", tone: MUTED };
};

// সাড়া বন্ধ হতে কত বাকি — "অপেক্ষায়" এর জন্য
const leftText = (closesAt) => {
  const left = new Date(closesAt).getTime() - Date.now();
  if (left <= HOUR_MS) return "১ ঘণ্টার কম বাকি";
  if (left < 24 * HOUR_MS) return `আর ${toBanglaNumber(Math.floor(left / HOUR_MS))} ঘণ্টা`;
  return `আর ${toBanglaNumber(Math.floor(left / (24 * HOUR_MS)))} দিন`;
};

// কবে লাগবে · আপনি কবে আসবেন · কয়জন সাড়া · কত সময় বাকি · কয়টা ছবি দেখিয়েছেন
const extraOf = (row) =>
  [
    `কবে: ${whenText(row)}`,
    row.myResponse?.comeWhen && `আপনি: ${comeText(row.myResponse.comeWhen)}`,
    `${toBanglaNumber(row.responseCount)}/${toBanglaNumber(MAX_RESPONSES)} সাড়া`,
    row.tab === "waiting" && row.closesAt && leftText(row.closesAt),
    row.myResponse?.photos?.length && `${toBanglaNumber(row.myResponse.photos.length)}টা ছবি দেখিয়েছেন`,
  ]
    .filter(Boolean)
    .join(" · ");

// গ্রাহকের পোস্টের পাতা — "কাজ দিয়েছি" আর রেটিং সেখান থেকেই
const postLink = (code) => `${typeof window === "undefined" ? "" : window.location.origin}/booking/mistri/${code}`;
const NudgeLink = ({ href, icon: Icon, label, name }) => (
  <a href={href} target="_blank" rel="noreferrer" data-nudge={name} className="mt-1 inline-flex min-h-8 w-fit items-center gap-1 rounded-lg border border-primary/15 bg-primary-soft/70 px-2.5 text-xs font-semibold text-primary hover:bg-primary-soft">
    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
    {label}
  </a>
);
// যোগাযোগ হয়েছে → কাজ পাকা হলে "কাজ দিয়েছি" চাপতে বলা; কাজ পেয়েছি → রেটিং না দিলে রেটিং চাওয়া (মিস্ত্রি নিজে পাঠান)
const actionOf = (row) => {
  if (!row.contactPhone) return null;
  if (row.tab === "contacted") {
    return <NudgeLink name="hire" icon={CheckCircle2} label="&quot;কাজ দিয়েছি&quot; চাপতে বলুন" href={whatsappLink(row.contactPhone, `আসসালামু আলাইকুম, আমি Grihox এর মিস্ত্রি — আপনার ${row.workTypeName} এর কাজ। কাজটা আমাকে দিলে এই link এ "এঁকে কাজ দিয়েছি" চেপে দিন, ধন্যবাদ:\n${postLink(row.code)}`)} />;
  }
  if (row.tab === "hired" && !row.ratedAt) {
    return <NudgeLink name="rate" icon={Star} label="রেটিং চান" href={whatsappLink(row.contactPhone, `আসসালামু আলাইকুম, আমি Grihox এর মিস্ত্রি — আপনার ${row.workTypeName} এর কাজটা করেছি। কাজ কেমন হলো, এই link এ ১ মিনিটে রেটিং দিলে খুব উপকার হয়:\n${postLink(row.code)}`)} />;
  }
  return null;
};

const describe = (row) => ({
  id: row.myResponse?._id,
  title: row.workTypeName,
  place: row.areaName,
  extra: extraOf(row),
  contact: row.contactPhone ? { name: row.contactName, phone: row.contactPhone } : null,
  status: statusOf(row),
  href: `/mistri/jobs/${row.code}`,
  message: `আসসালামু আলাইকুম, Grihox এ আপনার পোস্ট দেখেছি — ${row.workTypeName}, ${row.areaName}`,
  action: actionOf(row),
});

const Stat = ({ label, value, hint, isAlert }) => (
  <span data-mine-stat={label} className="flex min-w-0 flex-col gap-1 rounded-2xl border border-sidebar-foreground/15 bg-sidebar-foreground/8 px-3 py-2.5">
    <span className="text-xs font-semibold text-sidebar-foreground/75">{label}</span>
    <span className="flex items-center gap-1.5 text-2xl leading-none font-bold text-sidebar-foreground tabular-nums">
      {value}
      {isAlert && <span className="h-2 w-2 rounded-full bg-danger" aria-hidden="true" />}
    </span>
    <span className="truncate text-[11px] text-sidebar-foreground/65">{hint}</span>
  </span>
);

// আমার সাড়া — উপরে ৪টা সংখ্যা; অবস্থা ধরে ট্যাব, খোঁজা, কাজের ধরন, পাতা; গ্রাহককে মনে করানোর WhatsApp; শেষ হওয়াগুলো তালিকা থেকে সরানো
const MistriResponsesPage = () => {
  const { data } = useGetMyMistriProfileQuery();
  const { data: dashData } = useGetMistriDashboardQuery(undefined, { refetchOnMountOrArgChange: 60 });
  const workTypes = data?.data?.workTypes ?? [];
  const dash = dashData?.data;
  const rate = dash?.stats.responses.current.responses ? Math.round((dash.stats.responses.current.hired / dash.stats.responses.current.responses) * 100) : null;

  const header = (board) => (
    <section className={cn("relative isolate overflow-hidden rounded-2xl bg-linear-to-br from-sidebar via-sidebar to-sidebar-end p-4 shadow-card")}>
      <div className="absolute -top-16 -right-10 -z-10 h-48 w-48 rounded-full bg-sidebar-accent/15 blur-3xl" aria-hidden="true" />
      <h1 className="text-xl font-bold text-sidebar-foreground">আমার সাড়া</h1>
      <p className="mt-0.5 max-w-2xl text-sm text-sidebar-foreground/75">কোন কাজে &quot;আমি পারব&quot; বলেছেন — গ্রাহক যোগাযোগ করলে তাঁর নাম আর নম্বর এখানেই।</p>
      <div data-mine-stats className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-4">
        <Stat label="যোগাযোগ হয়েছে" value={toBanglaNumber(board.counts.contacted ?? 0)} hint="ফোন করে কাজ পাকা করুন" isAlert={(board.counts.contacted ?? 0) > 0} />
        <Stat label="অপেক্ষায়" value={toBanglaNumber(board.counts.waiting ?? 0)} hint="গ্রাহক এখনো দেখছেন" />
        <Stat label="এই মাসে কাজ পেয়েছি" value={toBanglaNumber(dash?.hired.thisMonth ?? 0)} hint={`গত মাসে ${toBanglaNumber(dash?.hired.lastMonth ?? 0)}টা`} />
        <Stat label="কাজ পাওয়ার হার" value={rate === null ? "—" : `${toBanglaNumber(rate)}%`} hint="শেষ ৩০ দিনের সাড়া থেকে" />
      </div>
    </section>
  );

  return (
    <ResponseBoard
      tabs={TABS}
      useBoard={useGetMistriResponseBoardQuery}
      useHide={useHideMistriResponsesMutation}
      filter={workTypes.length > 1 ? { param: "work", label: "সব কাজ", options: workTypes.map(({ _id, name }) => ({ value: _id, label: name })) } : null}
      describe={describe}
      header={header}
      searchPlaceholder="এলাকা বা গ্রাহকের নাম"
      emptyText={{ contacted: "গ্রাহক যোগাযোগ করলে এখানে আসবে।", waiting: "কাছের কাজ পাতা থেকে পছন্দের কাজে \"আমি পারব\" চাপুন।", hired: "কাজ পেলে এখানে থাকবে।", done: "শেষ হওয়া সাড়া এখানে থাকে — ৯০ দিন পরে নিজে থেকে সরে যায়।" }}
      doneHint="শেষ হওয়া সাড়া ৯০ দিন পরে নিজে থেকে সরে যায়। চাইলে এখনই সরাতে পারেন — শুধু আপনার তালিকা থেকে।"
    />
  );
};

export default MistriResponsesPage;
