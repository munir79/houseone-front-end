"use client";

import { useMemo, useState } from "react";
import { Building2, HardHat, LifeBuoy, MessageCircle, Plus, Search, Store, Truck, Wrench, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { HELP_CONTENT, HELP_TABS } from "@/lib/helpContent";

const TAB_ICONS = { house: Building2, market: Store, engineer: HardHat, vehicle: Truck, mistri: Wrench };
// সব portal এর একটাই support নম্বর — না দেওয়া পর্যন্ত WhatsApp button লুকানো
const SUPPORT_WHATSAPP = (process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP || "").replace(/\D/g, "");

const Answer = ({ question, answer, topic }) => (
  <details data-help-item className="group h-fit rounded-2xl border border-border bg-surface px-5 shadow-card open:shadow-md">
    <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 py-3 text-sm font-semibold">
      <span>
        {topic && <span className="mb-0.5 block text-xs font-medium text-primary">{topic}</span>}
        {question}
      </span>
      <Plus className="h-4 w-4 shrink-0 text-primary transition-transform group-open:rotate-45" aria-hidden="true" />
    </summary>
    <p className="pb-4 text-sm leading-relaxed text-muted">{answer}</p>
  </details>
);

// সাহায্যের পাতা — portal বাছাই, খোঁজা, বিষয় ধরে প্রশ্ন-উত্তর, শেষে WhatsApp
const HelpView = ({ initialTab }) => {
  const [tab, setTab] = useState(initialTab);
  const [query, setQuery] = useState("");
  const text = HELP_CONTENT[tab];

  const pickTab = (key) => {
    setTab(key);
    window.history.replaceState(null, "", key === "house" ? "/help" : `/help?for=${key}`);
  };

  // খোঁজা — প্রশ্ন আর উত্তর দুটোতেই, বড়-ছোট অক্ষর না দেখে
  const results = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return null;
    return text.topics.flatMap(({ title, items }) => items.filter(([q, a]) => words.every((word) => `${q} ${a}`.toLowerCase().includes(word))).map(([q, a]) => ({ q, a, topic: title })));
  }, [query, text]);

  const whatsappHref = SUPPORT_WHATSAPP ? `https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent(text.lang === "bn" ? "আসসালামু আলাইকুম, Grihox নিয়ে সাহায্য দরকার।" : "Hello, I need help with Grihox.")}` : null;

  return (
    <div lang={text.lang} data-help-page={tab} className="bg-canvas">
      <section className="relative isolate overflow-hidden bg-sidebar pb-24">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(rgb(255_255_255/0.07)_1px,transparent_1px)] [background-size:22px_22px]" />
        <div aria-hidden="true" className="absolute -top-48 left-1/2 -z-10 h-[520px] w-[1000px] -translate-x-1/2 rounded-full bg-sidebar-accent/20 blur-3xl" />
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-6 px-4 pt-12 text-center md:px-6 md:pt-16">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sidebar-foreground/10 px-3 py-1 text-xs font-bold tracking-wide text-sidebar-accent uppercase ring-1 ring-sidebar-foreground/15">
            <LifeBuoy className="h-3.5 w-3.5" aria-hidden="true" />
            {text.eyebrow}
          </span>
          <h1 className="text-4xl leading-tight font-extrabold tracking-tight text-sidebar-foreground sm:text-5xl">{text.title}</h1>
          <p className="max-w-2xl text-base text-sidebar-foreground/80 sm:text-lg">{text.subtitle}</p>

          <label className="relative w-full max-w-xl">
            <span className="sr-only">{text.search}</span>
            <Search className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input
              data-help-search
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={text.search}
              className="h-14 w-full rounded-2xl border border-transparent bg-surface pr-12 pl-12 text-base text-foreground shadow-card focus:ring-4 focus:ring-sidebar-accent/30 focus:outline-none"
            />
            {query && (
              <button type="button" aria-label="Clear" onClick={() => setQuery("")} className="absolute top-1/2 right-3 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:bg-primary-soft">
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </label>

          <div data-help-tabs role="tablist" aria-label="Choose who you are" className="flex max-w-full gap-1 overflow-x-auto rounded-2xl bg-sidebar-foreground/10 p-1.5 ring-1 ring-sidebar-foreground/15 [scrollbar-width:none]">
            {HELP_TABS.map(({ key, label }) => {
              const Icon = TAB_ICONS[key];
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={tab === key}
                  onClick={() => pickTab(key)}
                  className={cn("flex min-h-10 shrink-0 items-center gap-2 rounded-xl px-3.5 text-sm font-semibold whitespace-nowrap transition-colors", tab === key ? "bg-sidebar-accent text-sidebar shadow-card" : "text-sidebar-foreground/80 hover:bg-sidebar-foreground/10 hover:text-sidebar-foreground")}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="relative mx-auto -mt-14 flex max-w-5xl flex-col gap-10 px-4 pb-16 md:px-6">
        {results ? (
          <section data-help-results className="flex flex-col gap-3 rounded-3xl bg-surface/60 p-4 ring-1 ring-border backdrop-blur sm:p-6">
            <p className="text-sm font-semibold text-muted">{results.length ? text.results(results.length) : text.noResults}</p>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {results.map(({ q, a, topic }) => (
                <Answer key={q} question={q} answer={a} topic={topic} />
              ))}
            </div>
          </section>
        ) : (
          <>
            <nav aria-label="Topics" data-help-topics className="flex flex-wrap justify-center gap-2 rounded-3xl bg-surface p-3 shadow-card">
              {text.topics.map(({ key, title, items }) => (
                <a key={key} href={`#help-${key}`} className="rounded-full bg-primary-soft px-3.5 py-1.5 text-sm font-semibold text-primary hover:bg-border">
                  {title} <span className="text-xs text-muted">· {text.lang === "bn" ? items.length.toLocaleString("bn-BD") : items.length}</span>
                </a>
              ))}
            </nav>
            {text.topics.map(({ key, title, items }) => (
              <section key={key} id={`help-${key}`} data-help-topic={key} className="flex scroll-mt-24 flex-col gap-3">
                <h2 className="text-xl font-extrabold tracking-tight">{title}</h2>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {items.map(([q, a]) => (
                    <Answer key={q} question={q} answer={a} />
                  ))}
                </div>
              </section>
            ))}
          </>
        )}

        <section data-help-contact className="relative isolate overflow-hidden rounded-3xl bg-linear-to-br from-primary to-sidebar px-6 py-10 text-center sm:px-10">
          <div aria-hidden="true" className="absolute -top-24 -right-24 -z-10 h-64 w-64 rounded-full bg-sidebar-accent/25 blur-3xl" />
          <h2 className="text-2xl font-extrabold tracking-tight text-sidebar-foreground sm:text-3xl">{text.stillTitle}</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-sidebar-foreground/80 sm:text-base">{text.stillText}</p>
          {whatsappHref && (
            <a data-help-whatsapp href={whatsappHref} target="_blank" rel="noreferrer" className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-xl bg-sidebar-accent px-6 text-sm font-bold text-sidebar transition-colors hover:bg-sidebar-accent/90">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              {text.whatsapp}
            </a>
          )}
          <p className="mt-4 text-xs text-sidebar-foreground/70">{text.soonText}</p>
        </section>
      </div>
    </div>
  );
};

export default HelpView;
