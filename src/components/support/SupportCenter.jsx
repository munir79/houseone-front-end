"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ImagePlus, LifeBuoy, MessageCircle, Plus, Search, Send, X } from "lucide-react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Skeleton from "@/components/ui/Skeleton";
import Textarea from "@/components/ui/Textarea";
import { cn } from "@/lib/cn";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { HELP_CONTENT } from "@/lib/helpContent";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { uploadImage } from "@/lib/uploadImage";
import { useGetUploadSignatureMutation } from "@/redux/features/location/locationApi";
import { useCloseTicketMutation, useCreateTicketMutation, useGetMyTicketQuery, useGetMyTicketsQuery, useReplyTicketMutation } from "@/redux/features/support/supportApi";

const SUPPORT_WHATSAPP = (process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP || "").replace(/\D/g, "");

const TEXT = {
  en: {
    title: "Help & Support",
    subtitle: "Search answers, message us on WhatsApp, or report a problem.",
    search: "Search for help…",
    noResults: "No answers match. Report the problem below and we'll help.",
    allHelp: "Open the full Help Center",
    whatsapp: "WhatsApp us",
    whatsappHint: "10am–8pm · Bangla or English",
    report: "Report a problem",
    category: "What is it about?",
    categories: { payment: "Payment", work: "Bills or work", bug: "Something is broken", other: "Other" },
    message: "Tell us what happened",
    messageHint: "What were you trying to do, and what went wrong?",
    trx: "bKash TrxID (if you paid)",
    screenshot: "Add a screenshot",
    send: "Send",
    sending: "Sending…",
    sent: (code) => `Sent — your ticket is ${code}. We'll reply here.`,
    tickets: "My tickets",
    noTickets: "No tickets yet.",
    statuses: { open: "Open", replied: "Replied", closed: "Closed" },
    priority: "Pro",
    back: "All tickets",
    you: "You",
    support: "Grihox Support",
    reply: "Write a reply…",
    close: "Close ticket",
    closed: "This ticket is closed. Write again to reopen it.",
    replies: (count) => `${count} repl${count === 1 ? "y" : "ies"}`,
    dateLocale: "en-GB",
    fail: "Couldn't send. Please try again.",
    uploadFail: "Couldn't upload the picture.",
  },
  bn: {
    title: "সাহায্য",
    subtitle: "উত্তর খুঁজুন, WhatsApp করুন, বা সমস্যা জানান।",
    search: "কী জানতে চান, লিখুন…",
    noResults: "কোনো উত্তর মেলেনি। নিচে সমস্যাটা জানান, আমরা সাহায্য করব।",
    allHelp: "পুরো সাহায্যের পাতা খুলুন",
    whatsapp: "WhatsApp করুন",
    whatsappHint: "সকাল ১০টা – রাত ৮টা · বাংলায়",
    report: "সমস্যা জানান",
    category: "কী নিয়ে সমস্যা?",
    categories: { payment: "টাকা দেওয়া", work: "কাজ বা অনুরোধ", bug: "কিছু কাজ করছে না", other: "অন্য কিছু" },
    message: "কী হয়েছে লিখুন",
    messageHint: "কী করতে চাইছিলেন, আর কী সমস্যা হলো?",
    trx: "bKash TrxID (টাকা দিয়ে থাকলে)",
    screenshot: "ছবি (screenshot) দিন",
    send: "পাঠান",
    sending: "পাঠানো হচ্ছে…",
    sent: (code) => `পাঠানো হয়েছে — আপনার নম্বর ${code}। উত্তর এখানেই আসবে।`,
    tickets: "আমার জানানো সমস্যা",
    noTickets: "এখনো কিছু জানাননি।",
    statuses: { open: "খোলা", replied: "উত্তর এসেছে", closed: "বন্ধ" },
    priority: "Pro",
    back: "সব সমস্যা",
    you: "আপনি",
    support: "Grihox সাহায্য",
    reply: "উত্তর লিখুন…",
    close: "বন্ধ করুন",
    closed: "এটা বন্ধ। আবার লিখলে খুলে যাবে।",
    replies: (count) => `${toBanglaNumber(count)}টা উত্তর`,
    dateLocale: "bn-BD",
    fail: "পাঠানো যায়নি। আবার চেষ্টা করুন।",
    uploadFail: "ছবি তোলা যায়নি।",
  },
};
const STATUS_TONES = { open: "bg-warning-soft text-warning-foreground", replied: "bg-success-soft text-success-foreground", closed: "bg-primary-soft text-muted" };

const dateText = (value, text) => new Date(value).toLocaleString(text.dateLocale, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

// সমস্যা জানানো — বিষয়, লেখা, (টাকা হলে) TrxID, ঐচ্ছিক ছবি; কোন পাতা থেকে এসেছেন নিজে যায়
const ReportForm = ({ text, fromPage, onSent }) => {
  const [category, setCategory] = useState("");
  const [message, setMessage] = useState("");
  const [trxID, setTrxID] = useState("");
  const [shot, setShot] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileRef = useRef(null);
  const [getSignature] = useGetUploadSignatureMutation();
  const [createTicket, { isLoading }] = useCreateTicketMutation();

  const pick = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setIsUploading(true);
    try {
      const { data: signature } = await getSignature("support").unwrap();
      const uploaded = await uploadImage(file, signature);
      setShot({ ...uploaded, preview: URL.createObjectURL(file) });
    } catch {
      toast.error(text.uploadFail);
    } finally {
      setIsUploading(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    try {
      const { data } = await createTicket({ category, message, page: fromPage, trxID: category === "payment" ? trxID : "", screenshot: shot ? { publicId: shot.publicId, version: shot.version, signature: shot.signature, format: shot.format } : null }).unwrap();
      toast.success(text.sent(data.code));
      setCategory("");
      setMessage("");
      setTrxID("");
      setShot(null);
      onSent?.(data.code);
    } catch (err) {
      toast.error(getErrorMessage(err, text.fail));
    }
  };

  return (
    <form data-support-form onSubmit={submit} className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5 shadow-card">
      <h2 className="text-lg font-bold">{text.report}</h2>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-semibold">{text.category}</legend>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(text.categories).map(([key, label]) => (
            <button key={key} type="button" data-support-category={key} aria-pressed={category === key} onClick={() => setCategory(key)} className={cn("min-h-11 rounded-xl border px-3 text-sm font-semibold transition-colors", category === key ? "border-primary bg-primary text-primary-foreground" : "border-border bg-primary-soft/50 text-foreground hover:bg-primary-soft")}>
              {label}
            </button>
          ))}
        </div>
      </fieldset>
      <Textarea id="supportMessage" label={text.message} placeholder={text.messageHint} rows={4} maxLength={2000} value={message} onChange={(event) => setMessage(event.target.value)} />
      {category === "payment" && <Input id="supportTrx" label={text.trx} placeholder="e.g. DLR20QNM3I" value={trxID} maxLength={30} onChange={(event) => setTrxID(event.target.value)} />}
      <div className="flex flex-wrap items-center gap-3">
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={pick} data-support-file />
        {shot ? (
          <span className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={shot.preview} alt="" className="h-16 w-16 rounded-lg border border-border object-cover" />
            <button type="button" aria-label="Remove" onClick={() => setShot(null)} className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-surface shadow-card">
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </span>
        ) : (
          <Button type="button" variant="secondary" disabled={isUploading} onClick={() => fileRef.current?.click()}>
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
            {isUploading ? "…" : text.screenshot}
          </Button>
        )}
      </div>
      <Button type="submit" data-support-send disabled={isLoading || isUploading || !category || message.trim().length < 10}>
        <Send className="h-4 w-4" aria-hidden="true" />
        {isLoading ? text.sending : text.send}
      </Button>
    </form>
  );
};

// একটা সমস্যা — কথোপকথন, উত্তর লেখা, বন্ধ করা
const TicketThread = ({ code, text, onBack }) => {
  const { data, isLoading } = useGetMyTicketQuery(code, { pollingInterval: 60000 });
  const [message, setMessage] = useState("");
  const [reply, { isLoading: isSending }] = useReplyTicketMutation();
  const [close, { isLoading: isClosing }] = useCloseTicketMutation();
  const ticket = data?.data;

  const send = async (event) => {
    event.preventDefault();
    try {
      await reply({ code, message }).unwrap();
      setMessage("");
    } catch (err) {
      toast.error(getErrorMessage(err, text.fail));
    }
  };

  return (
    <section data-support-thread={code} className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5 shadow-card">
      <button type="button" onClick={onBack} className="flex w-fit items-center gap-1 text-sm font-semibold text-primary hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {text.back}
      </button>
      {isLoading || !ticket ? (
        <Skeleton className="h-40 w-full rounded-xl" />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold">
              {ticket.code} · {text.categories[ticket.category]}
            </h2>
            <span data-ticket-status={ticket.status} className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", STATUS_TONES[ticket.status])}>
              {text.statuses[ticket.status]}
            </span>
          </div>
          {ticket.trxID && <p className="text-xs text-muted">TrxID: {ticket.trxID}</p>}
          <ol className="flex flex-col gap-3">
            {ticket.messages.map((item, index) => (
              <li key={index} data-thread-message={item.from} className={cn("max-w-[85%] rounded-2xl px-4 py-2.5 text-sm", item.from === "user" ? "self-end bg-primary text-primary-foreground" : "self-start bg-primary-soft")}>
                <p className={cn("mb-0.5 text-xs font-semibold", item.from === "user" ? "text-primary-foreground/80" : "text-primary")}>
                  {item.from === "user" ? text.you : text.support} · {dateText(item.at, text)}
                </p>
                <p className="whitespace-pre-wrap">{item.text}</p>
              </li>
            ))}
          </ol>
          {ticket.screenshotUrl && (
            <a href={ticket.screenshotUrl} target="_blank" rel="noreferrer" className="w-fit">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ticket.screenshotUrl} alt="" className="h-24 rounded-lg border border-border object-cover" />
            </a>
          )}
          {ticket.status === "closed" && <p className="text-sm text-muted">{text.closed}</p>}
          <form onSubmit={send} className="flex flex-col gap-2">
            <Textarea id="ticketReply" label={text.reply} rows={3} maxLength={2000} value={message} onChange={(event) => setMessage(event.target.value)} />
            <div className="flex flex-wrap gap-2">
              <Button type="submit" data-thread-send disabled={isSending || !message.trim()}>
                <Send className="h-4 w-4" aria-hidden="true" />
                {text.send}
              </Button>
              {ticket.status !== "closed" && (
                <Button type="button" variant="secondary" data-thread-close disabled={isClosing} onClick={() => close(code)}>
                  {text.close}
                </Button>
              )}
            </div>
          </form>
        </>
      )}
    </section>
  );
};

// সাহায্যের পাতা — বাড়িওয়ালা /support, সেবাদাতা নিজের portal এর /help
// helpKey — কোন portal এর প্রশ্ন-উত্তর (house, market, engineer, vehicle, mistri)
const SupportCenter = ({ lang, helpKey }) => {
  const text = TEXT[lang];
  const help = HELP_CONTENT[helpKey];
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const open = searchParams.get("ticket");
  const [query, setQuery] = useState("");
  const { data: ticketsData, isLoading } = useGetMyTicketsQuery();
  const tickets = ticketsData?.data ?? [];
  // কোন পাতা থেকে এলেন — আগের পাতা (একই site হলে)
  const [fromPage] = useState(() => (typeof document !== "undefined" && document.referrer.startsWith(window.location.origin) ? new URL(document.referrer).pathname : pathname));

  const results = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return null;
    return help.topics.flatMap(({ items }) => items).filter(([q, a]) => words.every((word) => `${q} ${a}`.toLowerCase().includes(word))).slice(0, 6);
  }, [query, help]);

  const openTicket = (code) => router.replace(code ? `${pathname}?ticket=${code}` : pathname, { scroll: false });
  const whatsappHref = SUPPORT_WHATSAPP ? `https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent(lang === "bn" ? "আসসালামু আলাইকুম, Grihox নিয়ে সাহায্য দরকার।" : "Hello, I need help with Grihox.")}` : null;

  return (
    <div data-support-center={helpKey} lang={lang} className="@container flex flex-col gap-5">
      <section className="relative isolate overflow-hidden rounded-2xl bg-linear-to-br from-sidebar via-sidebar to-sidebar-end p-5 shadow-card">
        <div aria-hidden="true" className="absolute -top-16 -right-10 -z-10 h-48 w-48 rounded-full bg-sidebar-accent/15 blur-3xl" />
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sidebar-accent/20 text-sidebar-accent">
            <LifeBuoy className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-sidebar-foreground @xl:text-2xl">{text.title}</h1>
            <p className="mt-0.5 text-sm text-sidebar-foreground/75">{text.subtitle}</p>
          </div>
        </div>
        <label className="relative mt-4 block">
          <span className="sr-only">{text.search}</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input data-support-search type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={text.search} className="h-12 w-full rounded-xl bg-surface pr-4 pl-10 text-sm shadow-card focus:ring-4 focus:ring-sidebar-accent/30 focus:outline-none" />
        </label>
      </section>

      {results && (
        <section data-support-results className="flex flex-col gap-2">
          {results.length === 0 && <p className="text-sm text-muted">{text.noResults}</p>}
          {results.map(([q, a]) => (
            <details key={q} className="group rounded-xl border border-border bg-surface px-4 shadow-card">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold">
                {q}
                <Plus className="h-4 w-4 shrink-0 text-primary transition-transform group-open:rotate-45" aria-hidden="true" />
              </summary>
              <p className="pb-3 text-sm text-muted">{a}</p>
            </details>
          ))}
        </section>
      )}

      <div className="grid grid-cols-1 items-start gap-5 @3xl:grid-cols-[1fr_1.1fr]">
        <div className="flex min-w-0 flex-col gap-5">
          {whatsappHref && (
            <a data-support-whatsapp href={whatsappHref} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card hover:bg-primary-soft/40">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-success-soft text-success-foreground">
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-sm font-bold">{text.whatsapp}</span>
                <span className="block text-xs text-muted">{text.whatsappHint}</span>
              </span>
            </a>
          )}
          <ReportForm text={text} fromPage={fromPage} onSent={openTicket} />
          <Link href={`/help?for=${helpKey}`} className="w-fit text-sm font-semibold text-primary hover:underline">
            {text.allHelp}
          </Link>
        </div>

        <div className="min-w-0">
          {open ? (
            <TicketThread key={open} code={open} text={text} onBack={() => openTicket(null)} />
          ) : (
            <section data-support-tickets className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5 shadow-card">
              <h2 className="text-lg font-bold">{text.tickets}</h2>
              {isLoading ? (
                <Skeleton className="h-24 w-full rounded-xl" />
              ) : tickets.length === 0 ? (
                <p className="text-sm text-muted">{text.noTickets}</p>
              ) : (
                <ul className="flex flex-col divide-y divide-border">
                  {tickets.map((ticket) => (
                    <li key={ticket.code}>
                      <button type="button" data-ticket-row={ticket.code} onClick={() => openTicket(ticket.code)} className="flex w-full flex-col gap-1 py-3 text-left hover:bg-primary-soft/30">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold">{ticket.code}</span>
                          <span className="text-xs text-muted">{text.categories[ticket.category]}</span>
                          {ticket.isPriority && <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">{text.priority}</span>}
                          <span className={cn("ml-auto rounded-full px-2.5 py-0.5 text-xs font-bold", STATUS_TONES[ticket.status])}>{text.statuses[ticket.status]}</span>
                        </span>
                        <span className="line-clamp-2 text-sm text-muted">{ticket.preview}</span>
                        <span className="text-xs text-muted">
                          {dateText(ticket.lastActivityAt, text)}
                          {ticket.replies > 0 && ` · ${text.replies(ticket.replies)}`}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

export default SupportCenter;
