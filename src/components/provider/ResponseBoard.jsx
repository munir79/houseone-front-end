"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, MessageCircle, Phone, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import PageNav from "@/components/provider/PageNav";
import SearchBox from "@/components/provider/SearchBox";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Checkbox from "@/components/ui/Checkbox";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import EmptyState from "@/components/ui/EmptyState";
import Select from "@/components/ui/Select";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { whatsappLink } from "@/lib/mistriOptions";
import { useProviderPortal } from "@/components/provider/ProviderPortal";
import { portalNumber } from "@/lib/portals/portalText";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

const DAY_MS = 24 * 60 * 60 * 1000;

// portal এর ভাষায় — মিস্ত্রি আর গাড়িওয়ালা বাংলায়, ইঞ্জিনিয়ার English এ
const TEXT = {
  bn: {
    days: [
      { value: "", label: "সব সময়" },
      { value: "7", label: "শেষ ৭ দিন" },
      { value: "30", label: "শেষ ৩০ দিন" },
      { value: "90", label: "শেষ ৯০ দিন" },
    ],
    today: "আজ",
    yesterday: "গতকাল",
    daysAgo: (days) => `${toBanglaNumber(days)} দিন আগে`,
    locale: "bn-BD",
    status: "অবস্থা",
    when: "কবের",
    search: "খুঁজুন",
    hidden: (count) => `${toBanglaNumber(count)}টা তালিকা থেকে সরানো হয়েছে`,
    hideFailed: "সরানো যায়নি।",
    hidePicked: (count) => `বাছাই করা ${toBanglaNumber(count)}টা সরান`,
    hideAll: "সব শেষ হওয়া সরান",
    noMatch: "কিছু মেলেনি",
    nothing: "এখানে কিছু নেই",
    changeFilter: "খোঁজা বা filter বদলে দেখুন।",
    work: "কাজ",
    where: "কোথায়",
    customer: "গ্রাহক",
    pick: "বাছুন",
    shownWhenChosen: "বাছলে দেখাবে",
    open: "খুলুন",
    confirmAll: "সব শেষ হওয়া সরাবেন?",
    confirmPicked: "তালিকা থেকে সরাবেন?",
    confirmText: "শুধু আপনার তালিকা থেকে সরবে — গ্রাহকের পাতা আর রেটিংয়ে কিছু বদলাবে না। ফিরিয়ে আনা যাবে না।",
    confirmYes: "হ্যাঁ, সরান",
  },
  en: {
    days: [
      { value: "", label: "All time" },
      { value: "7", label: "Last 7 days" },
      { value: "30", label: "Last 30 days" },
      { value: "90", label: "Last 90 days" },
    ],
    today: "Today",
    yesterday: "Yesterday",
    daysAgo: (days) => `${days} days ago`,
    locale: "en-GB",
    status: "Status",
    when: "When",
    search: "Search",
    hidden: (count) => `${count} removed from your list`,
    hideFailed: "Could not remove.",
    hidePicked: (count) => `Remove ${count} selected`,
    hideAll: "Remove all closed",
    noMatch: "No matches",
    nothing: "Nothing here yet",
    changeFilter: "Try a different search or filter.",
    work: "Project",
    where: "Location",
    customer: "Client",
    pick: "Select",
    shownWhenChosen: "Shown once chosen",
    open: "Open",
    confirmAll: "Remove all closed responses?",
    confirmPicked: "Remove from your list?",
    confirmText: "This only clears your own list — the client's page and your ratings stay the same. It cannot be undone.",
    confirmYes: "Yes, remove",
  },
};

// "আজ", "গতকাল", "৩ দিন আগে", নয়তো তারিখ
const whenText = (date, now, text) => {
  const days = Math.floor((now - new Date(date).getTime()) / DAY_MS);
  if (days <= 0) return text.today;
  if (days === 1) return text.yesterday;
  if (days < 7) return text.daysAgo(days);
  return new Date(date).toLocaleDateString(text.locale, { day: "numeric", month: "short" });
};

const ContactButtons = ({ contact, message }) => (
  <span className="flex flex-wrap items-center gap-1.5">
    <a href={`tel:${contact.phone}`} className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-primary px-2.5 text-xs font-semibold text-primary-foreground hover:bg-primary-hover">
      <Phone className="h-3.5 w-3.5" aria-hidden="true" />
      {contact.phone}
    </a>
    <a href={whatsappLink(contact.phone, message)} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="inline-flex min-h-9 items-center rounded-lg border border-border bg-surface px-2 text-success hover:bg-background">
      <MessageCircle className="h-4 w-4" aria-hidden="true" />
    </a>
  </span>
);

// "আমার সাড়া" / "আমার বিড" — ট্যাব, খোঁজা, filter, পাতা; computer এ টেবিল, ফোনে কার্ড; শেষ হওয়াগুলো সরানো
// config: tabs, useBoard, useHide, filter ({ param, label, options }), describe(row) → { id, title, place, contact, status, extra, href, message, leading, action }
// action — যোগাযোগের নিচে বাড়তি বোতাম (যেমন মিস্ত্রির "কাজ দিয়েছি চাপতে বলুন")
// header(board) — উপরে সংখ্যার সারি (থাকলে); emptyAction — খালি হলে বোতাম (যেমন "New Leads এ যান")
const ResponseBoard = ({ tabs, useBoard, useHide, filter, describe, searchPlaceholder, emptyText, doneHint, whenLabel, header, emptyAction }) => {
  const { lang } = useProviderPortal();
  const text = TEXT[lang] ?? TEXT.bn;
  const [tab, setTab] = useState(tabs[0].value);
  const [q, setQ] = useState("");
  const [days, setDays] = useState("");
  const [extra, setExtra] = useState("");
  const [page, setPage] = useState(1);
  const [picked, setPicked] = useState([]);
  const [confirm, setConfirm] = useState(null);
  const [now] = useState(() => Date.now());
  const [hide, { isLoading: isHiding }] = useHide();

  const query = { tab, page, ...(q ? { q } : {}), ...(days ? { days } : {}), ...(filter && extra ? { [filter.param]: extra } : {}) };
  const { data, isLoading, isFetching } = useBoard(query, { refetchOnMountOrArgChange: 30 });
  const board = data?.data;
  const rows = board?.rows ?? [];
  const isDone = tab === "done";

  const change = (setter) => (value) => {
    setter(value);
    setPage(1);
    setPicked([]);
  };
  const togglePick = (id) => setPicked((prev) => (prev.includes(id) ? prev.filter((one) => one !== id) : [...prev, id]));

  const handleHide = async () => {
    try {
      const { data: result } = await hide(confirm === "all" ? { all: true } : { ids: picked }).unwrap();
      toast.success(text.hidden(result.hidden));
      setPicked([]);
      setConfirm(null);
    } catch (err) {
      toast.error(getErrorMessage(err, text.hideFailed));
    }
  };

  const items = rows.map((row) => ({ row, ...describe(row) }));

  return (
    <div data-response-board className="flex flex-col gap-4">
      {header && board && header(board)}

      <div data-board-toolbar className="flex flex-col gap-2 rounded-2xl border border-border bg-linear-to-b from-primary-soft/50 to-surface p-2.5 shadow-card">
        <div role="tablist" aria-label={text.status} className="flex gap-1 overflow-x-auto rounded-lg bg-surface/80 p-1 shadow-input [scrollbar-width:none]">
          {tabs.map(({ value, label }) => (
            <button key={value} type="button" role="tab" aria-selected={tab === value} data-board-tab={value} onClick={() => change(setTab)(value)} className={cn("flex min-h-9 flex-1 shrink-0 items-center justify-center gap-1.5 rounded-md px-3 text-sm font-semibold whitespace-nowrap transition-colors", tab === value ? "bg-primary text-primary-foreground" : "text-muted hover:text-primary")}>
              {label}
              <span className={cn("rounded px-1.5 text-xs tabular-nums", tab === value ? "bg-white/20" : "bg-background")}>{portalNumber(lang, board?.counts?.[value] ?? 0)}</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
          <SearchBox data-board-search label={text.search} placeholder={searchPlaceholder} onSearch={change(setQ)} className="col-span-2 sm:col-span-1" />
          {filter && (
            <div className="min-w-0">
              <Select id="boardFilter" aria-label={filter.label} compact options={[{ value: "", label: filter.label }, ...filter.options]} value={extra} onChange={(e) => change(setExtra)(e.target.value)} />
            </div>
          )}
          <div className={cn("min-w-0", !filter && "col-span-2 sm:col-span-1")}>
            <Select id="boardDays" aria-label={text.when} compact options={text.days} value={days} onChange={(e) => change(setDays)(e.target.value)} />
          </div>
        </div>
      </div>

      {isDone && (
        <div data-done-bar className="flex flex-col gap-2 rounded-xl bg-background px-3 py-2.5 sm:flex-row sm:items-center">
          <p className="min-w-0 flex-1 text-xs text-muted">{doneHint}</p>
          <div className="flex flex-wrap gap-2">
            {picked.length > 0 && (
              <Button size="sm" variant="outline" onClick={() => setConfirm("picked")} data-hide-picked>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                {text.hidePicked(picked.length)}
              </Button>
            )}
            {rows.length > 0 && (
              <Button size="sm" variant="ghost" className="text-danger!" onClick={() => setConfirm("all")} data-hide-all>
                {text.hideAll}
              </Button>
            )}
          </div>
        </div>
      )}

      {isLoading ? (
        <Skeleton className="h-48 w-full" />
      ) : items.length === 0 ? (
        <EmptyState icon={Search} title={q || days || extra ? text.noMatch : text.nothing} description={q || days || extra ? text.changeFilter : emptyText[tab]} action={q || days || extra ? null : emptyAction} />
      ) : (
        <>
          {/* computer — টেবিল */}
          <Card flush className={cn("hidden overflow-hidden md:block", isFetching && "opacity-70")}>
            <table data-board-table className="w-full text-sm">
              <thead className="bg-primary-soft/50 text-left text-xs text-muted">
                <tr>
                  {isDone && <th className="w-10 px-3 py-2.5" />}
                  <th className="px-3 py-2.5 font-semibold">{text.work}</th>
                  <th className="px-3 py-2.5 font-semibold">{text.where}</th>
                  <th className="px-3 py-2.5 font-semibold">{whenLabel ?? (lang === "en" ? "Responded" : "সাড়া দিয়েছেন")}</th>
                  <th className="px-3 py-2.5 font-semibold">{text.customer}</th>
                  <th className="px-3 py-2.5 font-semibold">{text.status}</th>
                  <th className="w-24 px-3 py-2.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map(({ row, id, title, place, contact, status, extra: more, href, message, leading, action }) => (
                  <tr key={row._id ?? row.code} data-board-row={row.code} className={cn("align-top transition-colors hover:bg-primary-soft/40", contact && "bg-success-soft/25")}>
                    {isDone && (
                      <td className="px-3 py-3">
                        <Checkbox id={`pick-${row.code}`} label={<span className="sr-only">{text.pick}</span>} checked={picked.includes(id)} onChange={() => togglePick(id)} />
                      </td>
                    )}
                    <td className="px-3 py-3">
                      <span className="flex items-start gap-3">
                        {leading}
                        <span className="min-w-0">
                          <span className="block font-semibold">{title}</span>
                          {more && <span className="block text-xs text-muted">{more}</span>}
                        </span>
                      </span>
                    </td>
                    <td className="px-3 py-3 text-muted">{place}</td>
                    <td className="px-3 py-3 whitespace-nowrap text-muted">{whenText(row.respondedAt ?? row.createdAt, now, text)}</td>
                    <td className="px-3 py-3">{contact ? <span className="flex flex-col gap-1"><span className="font-medium">{contact.name}</span><ContactButtons contact={contact} message={message} />{action}</span> : <span className="text-xs text-muted">{text.shownWhenChosen}</span>}</td>
                    <td className="px-3 py-3">
                      <span className={cn("inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap", status.tone)}>{status.label}</span>
                    </td>
                    <td className="px-3 py-3 text-right">
                      <Link href={href} className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                        {text.open}
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          {/* ফোন — কার্ড */}
          <div data-board-cards className={cn("flex flex-col gap-3 md:hidden", isFetching && "opacity-70")}>
            {items.map(({ row, id, title, place, contact, status, extra: more, href, message, leading, action }) => (
              <Card key={row._id ?? row.code} data-board-card={row.code} className={cn("flex flex-col gap-2", contact && "border-success/40")}>
                <div className="flex items-start gap-2">
                  {isDone && <Checkbox id={`pickm-${row.code}`} label={<span className="sr-only">{text.pick}</span>} checked={picked.includes(id)} onChange={() => togglePick(id)} />}
                  {leading}
                  <Link href={href} className="min-w-0 flex-1">
                    <span className="block font-semibold wrap-break-word">{title}</span>
                    <span className="block text-xs text-muted wrap-break-word">
                      {place} · {whenText(row.respondedAt ?? row.createdAt, now, text)}
                    </span>
                    {more && <span className="block text-xs text-muted">{more}</span>}
                  </Link>
                  <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold", status.tone)}>{status.label}</span>
                </div>
                {contact && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-success-soft/60 px-3 py-2">
                    <span className="text-sm font-medium">{contact.name}</span>
                    <ContactButtons contact={contact} message={message} />
                    {action && <span className="basis-full">{action}</span>}
                  </div>
                )}
              </Card>
            ))}
          </div>

          <PageNav page={page} pages={board.pages} onChange={setPage} lang={lang} />
        </>
      )}

      {confirm && (
        <ConfirmDialog
          title={confirm === "all" ? text.confirmAll : text.confirmPicked}
          message={text.confirmText}
          confirmLabel={text.confirmYes}
          isLoading={isHiding}
          onConfirm={handleHide}
          onClose={() => setConfirm(null)}
        />
      )}
    </div>
  );
};

export default ResponseBoard;
