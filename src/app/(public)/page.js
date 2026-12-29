import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, BadgeDollarSign, BarChart3, Building2, Check, ChevronDown, EyeOff, Flag, HardHat, Home, Landmark, Lock, Megaphone, ReceiptText, Store, Truck, Wallet, Wrench } from "lucide-react";
import DashboardMock from "@/components/home/DashboardMock";
import HomeSearch from "@/components/home/HomeSearch";
import { Float, HeroGroup, HeroItem, HomeMotion, Reveal, Stagger, StaggerItem } from "@/components/home/Motion";
import Objective from "@/components/home/Objective";
import OwnerCta from "@/components/home/OwnerCta";
import TrustMarquee from "@/components/home/TrustMarquee";
import WhyJoin from "@/components/home/WhyJoin";
import HowItWorks from "@/components/home/HowItWorks";
import LinkButton from "@/components/ui/LinkButton";
import { readJson } from "@/lib/publicProvider";
import { PUBLIC_BILLING_PLANS } from "@/utils/url";

// ছবি — public/images/home এ একই নামে নতুন ছবি রাখলেই বদলায়
const IMAGES = {
  hero: "/images/home/hero.jpg",
  rent: "/images/home/rent.png",
  buySell: "/images/home/buy-sell.jpg",
  mistri: "/images/home/mistri.png",
  vehicle: "/images/home/vehicle.png",
  engineer: "/images/home/engineer.jpg",
  market: "/images/home/market.jpg",
  safety: "/images/home/bg-safety.jpg",
  cta: "/images/home/bg-cta.jpg",
};

export const metadata = {
  title: "Grihox — Housing, construction and everyday services on one platform",
  description: "Find homes to rent, buy or sell property, hire a mistri, rent a pickup or truck, and find engineers and builders. House and market owners manage rent, bills and receipts in one place.",
  alternates: { canonical: "/" },
};

const ACTIONS = [
  { title: "Manage your house or market", text: "Tenants, rent, bills and receipts in one dashboard.", href: "/register?as=owner", image: IMAGES.hero, icon: Building2 },
  { title: "Buy or sell property", text: "Land, flats, full buildings and shops — straight from the owner.", href: "/buy-sell", image: IMAGES.buySell, icon: BadgeDollarSign },
  { title: "Find a mistri", text: "Electrician, plumber, painter, AC and more, near you.", href: "/find-mistri", image: IMAGES.mistri, icon: Wrench },
  { title: "Rent a pickup or truck", text: "House shifting, goods and office moves with fair bids.", href: "/find-vehicle", image: IMAGES.vehicle, icon: Truck },
  { title: "Hire engineers & builders", text: "Developers, contractors, architects and interior designers.", href: "/find-engineer", image: IMAGES.engineer, icon: HardHat },
  { title: "Find a home to rent", text: "Family flats, bachelor rooms, sublets, shops and offices.", href: "/to-let", image: IMAGES.rent, icon: Home },
];

const OWNER_POINTS = [
  { icon: Wallet, title: "Rent at a glance", text: "Who paid, who paid part, and what is still due this month." },
  { icon: ReceiptText, title: "Bills in one tap", text: "Make every bill together and send receipts on WhatsApp." },
  { icon: BarChart3, title: "Expenses and reports", text: "Income, costs and dues by month, with PDF." },
  { icon: Megaphone, title: "To-Let and Buy & Sell", text: "Post a vacant flat or a property for sale in a minute." },
];

const MARKET_POINTS = ["Monthly rent and service charge for every shop", "Salami and security deposit records", "Fixed yearly rent increase, worked out for you", "Shop owner samity: fees, fund, notices and committee"];

const SAFETY = [
  { icon: BadgeCheck, title: "Verified badge", text: "Providers who send their papers get checked and earn a ✓ badge." },
  { icon: EyeOff, title: "Number hidden first", text: "Phone numbers show only when someone taps Call or WhatsApp." },
  { icon: Flag, title: "Report fakes", text: "Anyone can report a fake post or profile, and we check every report." },
  { icon: Lock, title: "Your data stays yours", text: "We never sell your data. Owners' rent records are private to them." },
];

const FAQ = [
  ["Is Grihox free?", "Yes, you can start free. House and market owners get an 80-day free trial with every feature, then a free plan for one small house or market. Searching To-Let, Buy & Sell, mistri, vehicles and builders is always free."],
  ["Does Grihox take a commission?", "No. You talk to the owner or provider directly and pay them directly. Grihox only charges an optional monthly plan for owners and providers who want more."],
  ["How do I pay for a plan?", "With bKash, from the My Plan page. You pay on bKash's own page — we never see your PIN."],
  ["Who can see my phone number?", "Only people who tap Call or WhatsApp on your post or profile. We count each one so you can see the interest."],
  ["Can I use it in Bangla?", "Yes. Search pages and the mistri and vehicle portals are in Bangla. Owner and engineer dashboards are in English, with Bangla where it helps."],
];

const money = (amount) => `৳${Number(amount).toLocaleString("en-IN")}`;
// dark — গাঢ় পটভূমি বা ছবির উপরে
const SectionTitle = ({ eyebrow, title, text, center = true, dark = false }) => (
  <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-xl"}>
    {eyebrow && <p className={dark ? "text-sm font-semibold text-sidebar-accent" : "text-sm font-semibold text-primary"}>{eyebrow}</p>}
    <h2 className={dark ? "mt-1 text-2xl font-bold tracking-tight text-sidebar-foreground sm:text-3xl" : "mt-1 text-2xl font-bold tracking-tight sm:text-3xl"}>{title}</h2>
    {text && <p className={dark ? "mt-2 text-sidebar-foreground/80" : "mt-2 text-muted"}>{text}</p>}
  </div>
);

// home — পুরো Grihox এর ছবি: খোঁজা, মালিক, সেবাদাতা, নিরাপত্তা, দাম
export default async function HomePage() {
  const plans = await readJson(await fetch(PUBLIC_BILLING_PLANS, { next: { revalidate: 300 } })).catch(() => null);
  const price = (product, plan = "pro") => plans?.products?.[product]?.plans?.[plan]?.price?.["1"];
  const PRICES = [
    { title: "House & market owners", from: price("house"), note: "Pro for up to 5 houses. Free plan for 1 small house.", href: "/pricing?for=house" },
    { title: "Engineers & builders", from: price("engineer"), note: "30 days free. Business plan for companies.", href: "/pricing?for=engineer" },
    { title: "Pickup & truck owners", from: price("vehicle"), note: "30 days free. Free plan for 1 vehicle.", href: "/pricing?for=vehicle" },
    { title: "Mistri", from: price("mistri"), note: "30 days free. Free plan with 3 responses a month.", href: "/pricing?for=mistri" },
  ];

  return (
    <HomeMotion>
      {/* ===== Hero ===== */}
      <section data-home-hero className="relative isolate bg-sidebar">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <Image src={IMAGES.hero} alt="" fill priority sizes="100vw" className="object-cover object-[72%_60%]" />
          <div className="absolute inset-0 bg-linear-to-r from-sidebar via-sidebar/90 to-sidebar/40" />
        </div>
        <HeroGroup className="mx-auto flex max-w-6xl flex-col gap-7 px-4 py-12 md:px-6 md:py-20">
          <HeroItem className="max-w-2xl">
            <p className="text-sm font-semibold text-sidebar-accent">Bangladesh&apos;s integrated digital platform</p>
            <h1 className="mt-3 text-4xl leading-tight font-bold tracking-tight text-sidebar-foreground sm:text-5xl">
              Housing, construction and everyday services — <span className="text-sidebar-accent">one connected platform</span>
            </h1>
            <p className="mt-3 text-base text-sidebar-foreground/85 sm:text-lg">আবাসন ব্যবস্থাপনা, নির্মাণশিল্প আর দৈনন্দিন সেবা — সহজ, দক্ষ আর সংযুক্ত, সব এক জায়গায়।</p>
          </HeroItem>
          <HeroItem className="max-w-3xl">
            <HomeSearch />
          </HeroItem>
          <HeroItem className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <LinkButton href="/register" variant="accent" size="lg">
              Get started free
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </LinkButton>
            <OwnerCta />
          </HeroItem>
        </HeroGroup>
      </section>

      {/* ===== বিশ্বাসের সারি — চলমান ===== */}
      <TrustMarquee />

      {/* ===== আমাদের লক্ষ্য — তিনটা খাত, এক প্ল্যাটফর্ম ===== */}
      <Objective />

      {/* ===== কী করতে চান ===== */}
      <section id="features" data-home-actions className="scroll-mt-20 bg-canvas bg-dots py-14 md:py-20">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 md:px-6">
          <Reveal>
            <SectionTitle eyebrow="One place for everything" title="What do you want to do?" text="Pick what you need. Every search is free, and you talk to people directly." />
          </Reveal>
          <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ACTIONS.map(({ title, text, href, image, icon: Icon }) => (
              <StaggerItem key={title} className="flex">
                <Link href={href} data-home-action={href} className="group flex flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-card transition-shadow hover:shadow-lg">
                  <div className="relative aspect-[16/9] bg-primary-soft">
                    <Image src={image} alt="" fill sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-300 group-hover:scale-105" />
                    <span className="absolute bottom-3 left-3 flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-primary shadow-card">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col gap-1 p-4">
                    <h3 className="flex items-center justify-between gap-2 text-base font-bold">
                      {title}
                      <ArrowRight className="h-4 w-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </h3>
                    <p className="text-sm text-muted">{text}</p>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* ===== কেন যোগ দেবেন — প্রতিটা দলের জন্য ===== */}
      <section id="why-join" data-home-why-section className="relative isolate scroll-mt-20 overflow-hidden bg-linear-to-br from-sidebar via-sidebar to-sidebar-end py-14 md:py-20">
        <div aria-hidden="true" className="absolute -top-24 -left-20 -z-10 h-80 w-80 rounded-full bg-sidebar-accent/15 blur-3xl" />
        <div aria-hidden="true" className="absolute -right-20 -bottom-24 -z-10 h-96 w-96 rounded-full bg-sidebar-accent/10 blur-3xl" />
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 md:px-6">
          <Reveal>
            <SectionTitle dark eyebrow="Why join Grihox" title="A place for everyone who owns, builds or serves" text="Owners run their property, providers get work nearby — all free to start, with no commission." />
          </Reveal>
          <WhyJoin />
        </div>
      </section>

      {/* ===== বাড়ির মালিক ===== */}
      <section data-home-owners className="relative isolate overflow-hidden bg-linear-to-b from-primary-soft to-canvas py-14 md:py-20">
        <div aria-hidden="true" className="absolute top-10 -right-32 -z-10 h-96 w-96 rounded-full bg-accent/25 blur-3xl" />
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 md:px-6 lg:grid-cols-2">
          <div className="flex flex-col gap-6">
            <Reveal>
              <SectionTitle center={false} eyebrow="For house owners" title="Your flats, tenants and rent in one dashboard" text="Stop writing rent in a notebook. Grihox keeps every flat, tenant, bill and receipt in order — and works on your phone." />
            </Reveal>
            <ul className="grid gap-4 sm:grid-cols-2">
              {OWNER_POINTS.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-semibold">{title}</p>
                    <p className="text-sm text-muted">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="flex flex-col gap-3 sm:flex-row">
              <LinkButton href="/register?as=owner" size="lg">
                Start 80 days free
              </LinkButton>
              <LinkButton href="/pricing?for=house" variant="secondary" size="lg">
                See owner pricing
              </LinkButton>
            </div>
          </div>
          {/* Dashboard এর ছোট নমুনা — ছবি নয়, তাই সবসময় পরিষ্কার */}
          <Reveal delay={0.15}>
            <Float>
              <DashboardMock />
            </Float>
          </Reveal>
        </div>
      </section>

      {/* ===== মার্কেট আর সমিতি ===== */}
      <section data-home-market className="bg-surface bg-dots py-14 md:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 md:px-6 lg:grid-cols-2">
          <Reveal className="relative order-last aspect-[4/3] overflow-hidden rounded-3xl bg-primary-soft shadow-card lg:order-first">
            <Image src={IMAGES.market} alt="" fill sizes="(min-width: 1024px) 560px, 100vw" className="object-cover" />
          </Reveal>
          <div className="flex flex-col gap-5">
            <Reveal>
              <SectionTitle
                center={false}
                eyebrow="For market owners & shop samity"
                title="Run a market or a shop owner samity without the paperwork"
                text="Every shop, every trader and every taka of the samity fund — clear for owners, committee and members."
              />
            </Reveal>
            <ul className="flex flex-col gap-2.5">
              {MARKET_POINTS.map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-col gap-3 sm:flex-row">
              <LinkButton href="/register?as=owner" size="lg">
                <Store className="h-4 w-4" aria-hidden="true" />
                Add your market
              </LinkButton>
              <LinkButton href="/register?as=owner" variant="secondary" size="lg">
                <Landmark className="h-4 w-4" aria-hidden="true" />
                Start a samity
              </LinkButton>
            </div>
          </div>
        </div>
      </section>

      {/* ===== কীভাবে চলে ===== */}
      <section id="how-it-works" className="scroll-mt-20 bg-linear-to-b from-canvas to-primary-soft py-14 md:py-20">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 md:px-6">
          <Reveal>
            <SectionTitle eyebrow="How it works" title="Three simple steps, whoever you are" />
          </Reveal>
          <HowItWorks />
        </div>
      </section>

      {/* ===== নিরাপত্তা ===== */}
      <section data-home-safety className="relative isolate overflow-hidden bg-sidebar py-16 md:py-24">
        <Image src={IMAGES.safety} alt="" fill sizes="100vw" className="-z-20 object-cover" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-b from-sidebar/90 via-sidebar/80 to-sidebar/95" />
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 md:px-6">
          <Reveal>
            <SectionTitle dark eyebrow="Trust & safety" title="Built so you can deal with confidence" />
          </Reveal>
          <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SAFETY.map(({ icon: Icon, title, text }) => (
              <StaggerItem key={title} className="flex flex-col gap-3 rounded-2xl border border-sidebar-foreground/15 bg-sidebar-foreground/10 p-5 backdrop-blur-md">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sidebar-accent/20 text-sidebar-accent">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="font-bold text-sidebar-foreground">{title}</h3>
                <p className="text-sm text-sidebar-foreground/80">{text}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* ===== দাম ===== */}
      <section data-home-pricing className="bg-canvas bg-dots py-14 md:py-20">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 md:px-6">
          <Reveal>
            <SectionTitle eyebrow="Pricing" title="Start free. Pay only when you grow." text="Searching is always free. Owners and providers pick a monthly plan only if they need more." />
          </Reveal>
          <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PRICES.map(({ title, from, note, href }) => (
              <StaggerItem key={title} className="flex">
                <Link href={href} className="flex flex-1 flex-col gap-1 rounded-2xl border border-border bg-surface p-5 shadow-card transition-shadow hover:shadow-lg">
                  <p className="text-sm font-semibold text-muted">{title}</p>
                  <p className="text-2xl font-bold">
                    {from ? (
                      <>
                        {money(from)}
                        <span className="text-sm font-medium text-muted"> /month</span>
                      </>
                    ) : (
                      "Free to start"
                    )}
                  </p>
                  <p className="text-sm text-muted">{note}</p>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
          <div className="flex justify-center">
            <LinkButton href="/pricing" variant="secondary">
              See full pricing
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </LinkButton>
          </div>
        </div>
      </section>

      {/* ===== প্রশ্ন ===== */}
      <section data-home-faq className="bg-linear-to-b from-canvas to-primary-soft py-14 md:py-20">
        <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 md:px-6">
          <Reveal>
            <SectionTitle title="Questions people ask" />
          </Reveal>
          <div className="flex flex-col gap-2">
            {FAQ.map(([question, answer]) => (
              <details key={question} className="group rounded-2xl border border-border bg-surface px-4 shadow-card [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 font-semibold">
                  {question}
                  <ChevronDown className="h-5 w-5 shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <p className="pb-4 text-sm text-muted">{answer}</p>
              </details>
            ))}
          </div>
          <p className="text-center text-sm text-muted">
            More answers in the{" "}
            <Link href="/help" className="font-semibold text-primary hover:underline">
              Help Center
            </Link>
            .
          </p>
        </div>
      </section>

      {/* ===== শেষ ===== */}
      <section className="bg-primary-soft py-14 md:py-20">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <Reveal className="relative isolate overflow-hidden rounded-3xl bg-sidebar px-6 py-14 text-center text-sidebar-foreground shadow-2xl sm:px-12 md:py-20">
            <Image src={IMAGES.cta} alt="" fill sizes="(min-width: 1152px) 1152px, 100vw" className="-z-20 object-cover" />
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-br from-sidebar/95 via-sidebar/85 to-sidebar-end/70" />
            <div className="absolute -top-20 -right-16 -z-10 h-64 w-64 rounded-full bg-sidebar-accent/20 blur-3xl" aria-hidden="true" />
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Join Grihox today</h2>
            <p className="mx-auto mt-2 max-w-xl text-sidebar-foreground/80">Owners, people looking for a home, mistri, vehicle owners and builders — there is a place for you.</p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <LinkButton href="/register" variant="accent" size="lg">
                Get started free
              </LinkButton>
              <Link href="/to-let" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-sidebar-foreground/30 px-5 font-semibold text-sidebar-foreground hover:bg-sidebar-foreground/10">
                Browse To-Let
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </HomeMotion>
  );
}
