import { BadgeDollarSign, BarChart3, Briefcase, CalendarClock, ClipboardList, FileSignature, KeyRound, Layers, Megaphone, MessageCircle, ShieldCheck, Store } from "lucide-react";
import WhyJoinPage from "@/components/forPage/WhyJoinPage";
import { readJson } from "@/lib/publicProvider";
import { PUBLIC_BILLING_PLANS } from "@/utils/url";

export const metadata = {
  title: "Grihox for market owners — shops, rent, salami and service charge",
  description: "Run a market or shopping complex: monthly rent and service charge per shop, salami in installments, security deposit, fixed yearly rent increase and WhatsApp receipts. 80 days free.",
  alternates: { canonical: "/for/market-owners" },
};

const LABELS = {
  joinTip: "Why join as a market owner?",
  withGrihox: "With Grihox:",
  problemsEyebrow: "Sound familiar?",
  problemsTitle: "A market has a hundred moving parts",
  featuresEyebrow: "Made for markets",
  featuresTitle: "Every shop, every taka, in order",
  featuresText: "From a row of 10 shops to a shopping complex with basements and blocks.",
  stepsEyebrow: "Get started",
  stepsTitle: "Your market online in an afternoon",
  pricingEyebrow: "Pricing",
  fullPricing: "See full pricing",
  faqTitle: "Questions market owners ask",
};

const money = (amount) => `৳${Number(amount).toLocaleString("en-IN")}`;

// দোকানের তালিকার ছোট নমুনা — ছবি নয়
const SHOPS = [
  ["G-01", "Rahman Telecom", "Paid", "bg-success-soft text-success-foreground"],
  ["G-02", "Nur Fashion", "Due", "bg-warning-soft text-warning-foreground"],
  ["1-05", "Bismillah Pharmacy", "Paid", "bg-success-soft text-success-foreground"],
  ["B1-03", "Vacant", "To-Let", "bg-info-soft text-info-foreground"],
];
const MarketMock = () => (
  <div aria-hidden="true" data-market-mock className="rounded-3xl bg-linear-to-br from-sidebar to-sidebar-end p-4 shadow-2xl sm:p-6">
    <div className="rounded-2xl bg-background p-4">
      <p className="text-xs font-semibold text-muted">This month · City Plaza Market</p>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {[
          ["Rent + service", "৳6,80,000", "text-success-foreground"],
          ["Due", "৳45,000", "text-warning-foreground"],
          ["Shops", "48", "text-foreground"],
        ].map(([label, value, tone]) => (
          <div key={label} className="rounded-xl bg-surface p-3 shadow-card">
            <p className="text-[11px] text-muted">{label}</p>
            <p className={`text-sm font-bold sm:text-base ${tone}`}>{value}</p>
          </div>
        ))}
      </div>
      <ul className="mt-3 flex flex-col gap-2">
        {SHOPS.map(([code, name, status, tone]) => (
          <li key={code} className="flex items-center justify-between gap-2 rounded-xl bg-surface px-3 py-2.5 text-sm shadow-card">
            <span className="flex min-w-0 items-center gap-2">
              <span className="rounded-md bg-primary-soft px-1.5 py-0.5 text-xs font-bold text-primary">{code}</span>
              <span className="truncate font-medium">{name}</span>
            </span>
            <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${tone}`}>{status}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-accent px-3 py-2 text-xs font-semibold text-accent-foreground">
        <CalendarClock className="h-4 w-4" />
        G-02 rent goes up ৳2,000 from 1 Feb — approve?
      </p>
    </div>
  </div>
);

// মার্কেট মালিকের জন্য কেন Grihox — দাম backend থেকে
export default async function ForMarketOwnersPage() {
  const plans = await readJson(await fetch(PUBLIC_BILLING_PLANS, { next: { revalidate: 300 } })).catch(() => null);
  const market = plans?.products?.market;
  const trial = market?.plans?.trial ?? { places: 2, units: 15 };
  const free = market?.plans?.free ?? { places: 1, units: 4 };
  const pro = market?.plans?.pro ?? { places: 5, price: { 1: 299, 12: 2990 }, extraPrice: { 1: 50 } };
  const trialDays = market?.trialDays ?? 80;

  const page = {
    key: "market-owners",
    labels: LABELS,
    hero: {
      icon: Store,
      eyebrow: "For market owners",
      title: "Run your market without the ledger books",
      text: "Rent and service charge for every shop, salami in installments, security deposits and yearly rent increases — all worked out and remembered for you.",
      image: "/images/for/market-owners.jpg",
      primary: { label: "Join as a market owner", href: "/register?as=owner" },
      secondary: { label: "See pricing", href: "/pricing?for=market" },
      ticks: [`${trialDays} days free`, "No card needed", "Basements and blocks supported", "Your data is never deleted"],
    },
    problems: [
      { before: "Salami is paid in parts over months, and nobody is sure how much is still left.", after: "set the total and each installment with its date — every part gets its own receipt and a reminder." },
      { before: "Each shop's rent goes up on a different date, and you miss some.", after: "set a fixed taka increase every 1, 2 or 3 years. You get a reminder 30 days before and approve it." },
      { before: "Service charge differs from shop to shop, and changing it means a new list.", after: "keep a default for the market, adjust any shop, and change all shops together in one step." },
      { before: "Trade licences, NID copies and contracts sit in a drawer.", after: "traders fill an online form, and the contract with all money terms is saved with the shop." },
    ],
    features: [
      { icon: Layers, title: "Floors, basements and blocks", text: "Add your market once. Shop numbers like G-01 or B1-03 are created for you." },
      { icon: Briefcase, title: "Traders", text: "Business name and type, trade licence, owner NID and phone. One trader can hold several shops." },
      { icon: FileSignature, title: "Contracts", text: "Start date, duration, monthly rent, due day, advance, security and salami — with a renewal reminder." },
      { icon: BadgeDollarSign, title: "Salami (position money)", text: "Take it at once or in installments, each with a date, a receipt and a reminder." },
      { icon: ShieldCheck, title: "Security deposit", text: "Record what you took and what you returned when the trader leaves." },
      { icon: CalendarClock, title: "Yearly rent increase", text: "A fixed taka amount every 1, 2 or 3 years. Nothing changes until you approve it." },
      { icon: ClipboardList, title: "Bills: rent + service charge", text: "Every shop's monthly bill made together, with full or part payments." },
      { icon: MessageCircle, title: "WhatsApp receipts and notices", text: "Send receipts and rent-increase notices to traders on WhatsApp." },
      { icon: BarChart3, title: "Reports and PDF", text: "Rent, service charge, dues and expenses by month or year." },
      { icon: Megaphone, title: "Shop To-Let ads", text: "Post a vacant shop. Show the salami amount or \"negotiable\" — your choice." },
      { icon: Store, title: "Buy & Sell shops", text: "Selling a shop or commercial space? Post it and buyers call you directly." },
      { icon: KeyRound, title: "More than one owner", text: "Give other owners or family view-only or view-and-work access, with an activity log." },
    ],
    showcase: {
      eyebrow: "See it at a glance",
      title: "The whole market on one screen",
      text: "See this month's rent and service charge, who still owes, which shops are vacant, and what needs your approval.",
      points: ["Collected and due for the whole market", "Each shop with its trader and status", "Rent increases waiting for your approval"],
      visual: <MarketMock />,
    },
    steps: [
      { title: "Add your market", text: "Floors, basements and blocks. Grihox numbers the shops — rename any later." },
      { title: "Add traders and contracts", text: "Send the online form link, or type it in. Set rent, service charge, salami and security." },
      { title: "Bill, collect and approve", text: "Make the month's bills in one tap, take payments, and approve rent increases when they come up." },
    ],
    pricing: {
      title: "Start free. Pay only when you grow.",
      text: "Every feature is included in every plan. The market plan is separate from the house plan.",
      href: "/pricing?for=market",
      plans: [
        { name: "Free Trial", price: `${trialDays} days`, per: "free", points: [`Up to ${trial.places} markets`, `Up to ${trial.units} shops in each`, "Every feature included"] },
        { name: "Free", price: "৳0", per: "forever", points: [`${free.places} market with up to ${free.units} shops`, "Every feature included", "2 shop sell posts (lifetime)"] },
        { name: "Pro", badge: "Most popular", featured: true, price: money(pro.price["1"]), per: "/month", points: [`Up to ${pro.places} markets, unlimited shops`, `+${money(pro.extraPrice?.["1"] ?? 50)} a month for each extra market`, "40 shop sell posts a month", `12 months for ${money(pro.price["12"])}`] },
      ],
    },
    faq: [
      ["Can I record salami paid in installments?", "Yes. Set the total once, then add each installment with its amount and date. They must add up to the total. Each one gets its own receipt and a reminder on its date."],
      ["How does the yearly rent increase work?", "Set a fixed taka amount and how often — every 1, 2 or 3 years, counted from each shop's contract start. You get a reminder 30 days before and can approve, change or skip it. Nothing changes on its own."],
      ["Who pays the electricity bill?", "The trader pays it directly. Grihox only keeps the meter number. The monthly bill is rent plus service charge."],
      ["I have houses too. Do I need two accounts?", "No. Use one account and switch between your houses and markets from the profile menu. The house and market plans are separate."],
      ["What about a shop owner samity?", "A samity has its own place in Grihox — member fees with receipts, the fund, notices and the committee, open to every member."],
    ],
    cta: {
      image: "/images/home/bg-cta.jpg",
      title: "Bring your market online today",
      text: `${trialDays} days free with every feature. No card needed.`,
      button: "Create your free account",
    },
  };

  return <WhyJoinPage page={page} />;
}
