"use client";

import { useState } from "react";
import { ArrowRight, BadgeCheck, Building2, Check, CircleCheck, Database, HardHat, Info, MessageCircle, Minus, Plus, ShieldCheck, Sparkles, Store, Truck, Wrench } from "lucide-react";
import Link from "next/link";
import { useAuthToken } from "@/hooks/useAuthToken";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/formatMoney";
import { PRICING_TABS, PRICING_TEXT } from "@/lib/pricingText";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useGetMyProfileQuery } from "@/redux/features/auth/authApi";

const PLACE_TABS = ["house", "market"];
// login করা থাকলে নিজের package পাতায় — signup নয়
const PLAN_PAGES = { owner: { house: "/plan", market: "/plan" }, engineer: { engineer: "/engineer/plan" }, vehicle: { vehicle: "/vehicle/plan" }, mistri: { mistri: "/mistri/plan" } };
const CARD_ORDER = ["trial", "free", "pro", "business"];
const TAB_ICONS = { house: Building2, market: Store, engineer: HardHat, vehicle: Truck, mistri: Wrench };
const TRUST_ICONS = [ShieldCheck, BadgeCheck, Database, MessageCircle];

// প্রতিটা portal এর নিজের ভাষায় টাকা — বাংলা tab এ বাংলা অঙ্ক
const moneyIn = (lang) => (amount) => (lang === "bn" ? toBanglaNumber(formatMoney(amount)) : formatMoney(amount));
const numIn = (lang) => (value) => (lang === "bn" ? toBanglaNumber(value) : String(value));

// একটা package — বড় করে মাসে কত, নিচে একবারে কত আর কত বাঁচে; Pro গাঢ় আর একটু উঁচু
const PlanCard = ({ planKey, info, text, months, money, num, trialDays, href }) => {
  const card = text.cards[planKey];
  const isPaid = Boolean(info.price);
  const isPro = planKey === "pro";
  const total = isPaid ? info.price[months] : 0;
  const full = isPaid ? info.price[1] * months : 0;
  const perMonth = isPaid ? Math.round(total / months) : 0;
  const extra = info.extraPrice ? `${money(info.extraPrice[months])}${months === 1 ? text.perMonth : ` / ${text.durations[months]}`}` : null;

  return (
    <div
      data-plan-card={planKey}
      className={cn(
        "relative flex flex-col rounded-3xl p-6 transition-shadow",
        isPro ? "bg-linear-to-b from-primary to-sidebar text-sidebar-foreground shadow-[0_24px_60px_-20px_rgb(6_35_28/0.55)] ring-1 ring-primary lg:-translate-y-4" : "border border-border bg-surface shadow-card hover:shadow-lg"
      )}
    >
      {isPro && (
        <span className="absolute -top-3.5 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-sidebar-accent px-3 py-1 text-xs font-bold whitespace-nowrap text-sidebar shadow-card">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          {text.popular}
        </span>
      )}
      <div>
        <h3 className="text-lg font-bold">{card.name}</h3>
        <p className={cn("text-sm", isPro ? "text-sidebar-foreground/75" : "text-muted")}>{card.tag}</p>
      </div>

      <div className="mt-5 min-h-24">
        <p className="flex items-end gap-1">
          <span data-plan-price className="text-4xl leading-none font-extrabold tracking-tight">
            {isPaid ? money(perMonth) : text.free}
          </span>
          <span className={cn("pb-1 text-sm font-medium", isPro ? "text-sidebar-foreground/75" : "text-muted")}>{isPaid ? text.perMonth : planKey === "trial" ? text.forDays(num(trialDays)) : text.forever}</span>
        </p>
        {isPaid && (
          <div className={cn("mt-2 text-sm", isPro ? "text-sidebar-foreground/80" : "text-muted")}>
            {months === 1 ? (
              <p>{text.billedMonthly}</p>
            ) : (
              <>
                <p data-plan-total>
                  <span className="mr-1.5 line-through opacity-70">{money(full)}</span>
                  {text.billed(money(total), text.durations[months])}
                </p>
                <span data-plan-save className={cn("mt-1.5 inline-block rounded-full px-2 py-0.5 text-xs font-bold", isPro ? "bg-sidebar-accent/20 text-sidebar-accent" : "bg-success-soft text-success-foreground")}>
                  {text.save(money(full - total))}
                </span>
              </>
            )}
          </div>
        )}
      </div>

      <Link
        href={href}
        className={cn(
          "mt-5 flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
          isPro ? "bg-sidebar-accent text-sidebar hover:bg-sidebar-accent/90 focus-visible:outline-sidebar-accent" : "bg-primary-soft text-primary hover:bg-border focus-visible:outline-primary"
        )}
      >
        {card.cta}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>

      <ul className={cn("mt-6 flex flex-1 flex-col gap-3 border-t pt-5", isPro ? "border-sidebar-foreground/15" : "border-border")}>
        {card.points(info.limits ?? {}, extra).map((point) => (
          <li key={point} className="flex items-start gap-2.5 text-sm">
            <CircleCheck className={cn("mt-0.5 h-4 w-4 shrink-0", isPro ? "text-sidebar-accent" : "text-primary")} aria-hidden="true" />
            <span>{point}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

// কয়টা বাড়ি/মার্কেট — টেনে বা লিখে, সাথে সাথে মোট দাম
const Calculator = ({ pro, text, months, money }) => {
  const [count, setCount] = useState(7);
  const included = pro.places;
  const extraCount = Math.max(0, count - included);
  const total = pro.price[months] + extraCount * pro.extraPrice[months];
  const set = (value) => setCount(Math.min(200, Math.max(1, Number(value) || 1)));
  return (
    <div data-pricing-calculator className="flex flex-col gap-4 rounded-3xl border border-border bg-surface p-6 shadow-card">
      <h3 className="text-lg font-bold">{text.calculator.title}</h3>
      <div className="flex items-center gap-3">
        <button type="button" aria-label="Less" onClick={() => set(count - 1)} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary hover:bg-border">
          <Minus className="h-4 w-4" aria-hidden="true" />
        </button>
        <input type="range" min={1} max={50} value={Math.min(count, 50)} onChange={(event) => set(event.target.value)} aria-label={text.calculator.label} className="h-2 min-w-0 flex-1 cursor-pointer accent-primary" />
        <button type="button" aria-label="More" onClick={() => set(count + 1)} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary hover:bg-border">
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
        <input
          type="number"
          inputMode="numeric"
          min={1}
          max={200}
          value={count}
          onChange={(event) => set(event.target.value)}
          aria-label={text.calculator.label}
          className="h-10 w-20 shrink-0 rounded-md border border-input bg-surface px-3 text-center text-base font-semibold shadow-input focus:ring-3 focus:ring-primary/15 focus:outline-none"
        />
      </div>
      {count <= 1 ? (
        <p data-calc-total className="rounded-2xl bg-primary-soft px-4 py-3 text-sm font-semibold text-primary">
          {text.calculator.free}
        </p>
      ) : (
        <div className="rounded-2xl bg-linear-to-br from-primary-soft to-canvas px-4 py-3">
          <p className="text-sm text-muted">
            Pro {money(pro.price[months])} ({text.calculator.included(included)})
            {extraCount > 0 && ` + ${text.calculator.extra(extraCount, money(pro.extraPrice[months]))}`}
          </p>
          <p data-calc-total className="mt-1 flex flex-wrap items-baseline gap-x-2">
            <span className="text-xs font-semibold tracking-wide text-muted uppercase">{text.calculator.total}</span>
            <span className="text-2xl font-extrabold text-primary">{money(total)}</span>
            <span className="text-sm text-muted">/ {text.durations[months]}</span>
          </p>
        </div>
      )}
    </div>
  );
};

// package মিলিয়ে দেখা — ফোনে কার্ডের ভিতরে পাশে টানা যায়
const CompareTable = ({ rows, columns, text }) => {
  const proIndex = columns.findIndex(({ key }) => key === "pro");
  const cell = (value) =>
    value === true ? <Check className="mx-auto h-4 w-4 text-primary" aria-label="Yes" /> : value === false ? <Minus className="mx-auto h-4 w-4 text-muted/60" aria-label="No" /> : <span className="font-semibold">{value}</span>;
  return (
    <section data-pricing-compare className="rounded-3xl border border-border bg-surface shadow-card">
      <h2 className="px-6 pt-6 text-xl font-bold">{text.compareTitle}</h2>
      <div className="overflow-x-auto px-2 pb-4 [scrollbar-width:thin]">
        <table className="mt-4 w-full min-w-[560px] border-separate border-spacing-0 text-sm">
          <thead>
            <tr>
              <th className="sticky left-0 bg-surface px-4 py-3 text-left font-semibold text-muted">{text.compareFeature}</th>
              {columns.map(({ key, name }, index) => (
                <th key={key} className={cn("px-4 py-3 text-center font-bold", index === proIndex && "rounded-t-2xl bg-primary-soft text-primary")}>
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, ...values], rowIndex) => (
              <tr key={label}>
                <td className={cn("sticky left-0 bg-surface px-4 py-3 text-left", rowIndex < rows.length - 1 && "border-b border-border")}>{label}</td>
                {values.map((value, index) => (
                  <td key={index} className={cn("px-4 py-3 text-center", rowIndex < rows.length - 1 && "border-b border-border", index === proIndex && "bg-primary-soft/60", index === proIndex && rowIndex === rows.length - 1 && "rounded-b-2xl")}>
                    {cell(value)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

// দামের পাতা — উপরে portal আর সময় বাছাই, তারপর card, (বাড়ি/মার্কেটে) হিসাব, তুলনা, প্রশ্ন-উত্তর
const PricingView = ({ plans, initialTab }) => {
  const [tab, setTab] = useState(initialTab);
  const [months, setMonths] = useState(12);
  const text = PRICING_TEXT[tab];
  const product = plans?.products?.[tab];
  const token = useAuthToken();
  const { data: account } = useGetMyProfileQuery(undefined, { skip: !token });
  const href = PLAN_PAGES[account?.data?.accountType]?.[tab] ?? text.join;
  const money = moneyIn(text.lang);
  const num = numIn(text.lang);

  // link এ ?for= — share করলে একই tab খোলে
  const pickTab = (key) => {
    setTab(key);
    window.history.replaceState(null, "", key === "house" ? "/pricing" : `/pricing?for=${key}`);
  };

  const cards = product ? CARD_ORDER.filter((key) => product.plans[key]) : [];
  const columns = cards.map((key) => ({ key, name: text.cards[key].name }));
  const extraForTable = product?.plans.pro?.extraPrice ? `${money(product.plans.pro.extraPrice[1])}${text.perMonth}` : null;

  return (
    <div lang={text.lang} data-pricing-page={tab} className="bg-canvas">
      <section className="relative isolate overflow-hidden bg-sidebar pb-40">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(rgb(255_255_255/0.07)_1px,transparent_1px)] [background-size:22px_22px]" />
        <div aria-hidden="true" className="absolute -top-48 left-1/2 -z-10 h-[520px] w-[1000px] -translate-x-1/2 rounded-full bg-sidebar-accent/20 blur-3xl" />
        <div aria-hidden="true" className="absolute right-0 bottom-0 -z-10 h-72 w-72 rounded-full bg-primary/40 blur-3xl" />
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 px-4 pt-12 text-center md:px-6 md:pt-16">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sidebar-foreground/10 px-3 py-1 text-xs font-bold tracking-wide text-sidebar-accent uppercase ring-1 ring-sidebar-foreground/15">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {text.eyebrow}
          </span>
          <h1 className="max-w-3xl text-4xl leading-tight font-extrabold tracking-tight text-sidebar-foreground sm:text-5xl">{text.title}</h1>
          <p className="max-w-2xl text-base text-sidebar-foreground/80 sm:text-lg">{text.subtitle}</p>
          <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2">
            {text.trustChips.map((chip) => (
              <li key={chip} className="flex items-center gap-1.5 text-sm font-medium text-sidebar-foreground/90">
                <CircleCheck className="h-4 w-4 text-sidebar-accent" aria-hidden="true" />
                {chip}
              </li>
            ))}
          </ul>

          <div data-pricing-tabs role="tablist" aria-label="Choose who you are" className="flex max-w-full gap-1 overflow-x-auto rounded-2xl bg-sidebar-foreground/10 p-1.5 ring-1 ring-sidebar-foreground/15 backdrop-blur [scrollbar-width:none]">
            {PRICING_TABS.map(({ key, label }) => {
              const Icon = TAB_ICONS[key];
              const isOn = tab === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={isOn}
                  onClick={() => pickTab(key)}
                  className={cn("flex min-h-10 shrink-0 items-center gap-2 rounded-xl px-3.5 text-sm font-semibold whitespace-nowrap transition-colors", isOn ? "bg-sidebar-accent text-sidebar shadow-card" : "text-sidebar-foreground/80 hover:bg-sidebar-foreground/10 hover:text-sidebar-foreground")}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {label}
                </button>
              );
            })}
          </div>

          {product && (
            <div data-pricing-durations className="flex w-full flex-col items-center gap-2">
              {/* ফোনে ৪ ঘরে ভাগ — পাশে কাটে না */}
              <div role="group" aria-label="Pay for" className="grid w-full max-w-md grid-cols-4 gap-1 rounded-full bg-sidebar-foreground/10 p-1 ring-1 ring-sidebar-foreground/15 sm:flex sm:w-auto sm:max-w-none">
                {product.durations.map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={months === value}
                    onClick={() => setMonths(value)}
                    className={cn("min-h-9 rounded-full px-2 text-xs font-semibold whitespace-nowrap transition-colors sm:px-4 sm:text-sm", months === value ? "bg-primary text-sidebar-foreground ring-1 ring-sidebar-accent/50" : "text-sidebar-foreground/80 hover:text-sidebar-foreground")}
                  >
                    {text.durations[value]}
                  </button>
                ))}
              </div>
              <span className="rounded-full bg-sidebar-accent/15 px-2.5 py-0.5 text-xs font-bold text-sidebar-accent">
                {text.durations[12]} · {text.saveUpTo}
              </span>
            </div>
          )}
        </div>
      </section>

      <div className="relative mx-auto -mt-32 flex max-w-6xl flex-col gap-10 px-4 pb-16 md:px-6">
        {plans && !plans.live && (
          <p data-pricing-not-live className="mx-auto flex max-w-3xl items-start gap-2 rounded-2xl border border-primary/20 bg-surface/95 px-4 py-3 text-sm font-medium text-primary shadow-card backdrop-blur">
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {text.notLive}
          </p>
        )}

        {!product ? (
          <p className="rounded-3xl border border-border bg-surface p-8 text-center text-sm text-muted shadow-card">{text.lang === "bn" ? "দাম আনা যায়নি — একটু পরে আবার চেষ্টা করুন।" : "Couldn't load prices — please try again in a moment."}</p>
        ) : (
          <>
            <div className={cn("grid grid-cols-1 items-stretch gap-6 pt-4 md:grid-cols-2", cards.length === 4 ? "xl:grid-cols-4" : "lg:grid-cols-3")}>
              {cards.map((key) => (
                <PlanCard key={key} planKey={key} info={{ ...product.plans[key], limits: product.plans }} text={text} months={months} money={money} num={num} trialDays={product.trialDays} href={href} />
              ))}
            </div>

            <ul data-pricing-trust className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {text.trust.map(([title, body], index) => {
                const Icon = TRUST_ICONS[index];
                return (
                  <li key={title} className="flex items-start gap-3 rounded-2xl bg-surface/70 p-4 ring-1 ring-border">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-bold">{title}</p>
                      <p className="text-sm text-muted">{body}</p>
                    </div>
                  </li>
                );
              })}
            </ul>

            {PLACE_TABS.includes(tab) && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-3xl border border-border bg-surface p-6 shadow-card">
                  <h3 className="text-lg font-bold">{text.everything.title}</h3>
                  <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {text.everything.points.map((point) => (
                      <li key={point} className="flex items-start gap-2.5 text-sm">
                        <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
                <Calculator key={tab} pro={product.plans.pro} text={text} months={months} money={money} />
              </div>
            )}

            <CompareTable rows={text.compare(product.plans, extraForTable)} columns={columns} text={text} />
          </>
        )}

        <section data-pricing-faq className="flex flex-col gap-4">
          <h2 className="text-center text-2xl font-extrabold tracking-tight">{text.faqTitle}</h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {text.faq.map(([question, answer]) => (
              <details key={question} className="group h-fit rounded-2xl border border-border bg-surface px-5 shadow-card open:shadow-md">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold">
                  {question}
                  <Plus className="h-4 w-4 shrink-0 text-primary transition-transform group-open:rotate-45" aria-hidden="true" />
                </summary>
                <p className="pb-4 text-sm text-muted">{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section data-pricing-cta className="relative isolate overflow-hidden rounded-3xl bg-linear-to-br from-primary to-sidebar px-6 py-10 text-center sm:px-10">
          <div aria-hidden="true" className="absolute -top-24 -right-24 -z-10 h-64 w-64 rounded-full bg-sidebar-accent/25 blur-3xl" />
          <h2 className="text-2xl font-extrabold tracking-tight text-sidebar-foreground sm:text-3xl">{text.ctaTitle}</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-sidebar-foreground/80 sm:text-base">{text.ctaText}</p>
          <Link href={href} className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-xl bg-sidebar-accent px-6 text-sm font-bold text-sidebar transition-colors hover:bg-sidebar-accent/90">
            {text.ctaButton}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </section>
      </div>
    </div>
  );
};

export default PricingView;
