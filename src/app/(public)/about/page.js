import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeDollarSign, Building2, Eye, HardHat, Heart, Landmark, Languages, Lock, Store, Truck, Wrench } from "lucide-react";
import { HeroGroup, HeroItem, HomeMotion, Reveal, Stagger, StaggerItem } from "@/components/home/Motion";
import LinkButton from "@/components/ui/LinkButton";

export const metadata = {
  title: "About Grihox — built in Bangladesh, for Bangladesh's property",
  description: "Grihox brings house owners, market owners, samity, tenants, buyers, mistri, vehicle owners and builders into one honest platform — with no commission.",
  alternates: { canonical: "/about" },
};

const GROUPS = [
  { icon: Building2, title: "House owners", text: "Rent, bills and tenants in one place.", href: "/for/house-owners" },
  { icon: Store, title: "Market owners", text: "Shops, salami and service charge.", href: "/for/market-owners" },
  { icon: Landmark, title: "Shop owner samity", text: "Fees, fund and notices, open to members.", href: "/for/samity" },
  { icon: Wrench, title: "Mistri", text: "Nearby jobs, straight from customers.", href: "/for/mistri" },
  { icon: Truck, title: "Pickup & truck owners", text: "Moving requests and fair bids.", href: "/for/vehicle-owners" },
  { icon: HardHat, title: "Engineers & builders", text: "Projects, verified reviews and leads.", href: "/for/engineers" },
];

const VALUES = [
  { icon: BadgeDollarSign, title: "No commission, ever", text: "People deal with each other directly. We never take a cut of rent, sales, jobs or trips." },
  { icon: Eye, title: "Honest by design", text: "Numbers stay hidden until someone taps Call. Only real customers can rate. Verified badges are checked by people." },
  { icon: Languages, title: "Simple, and in Bangla", text: "Built for phones first, with Bangla where people need it — mistri, drivers, samity members and tenants." },
  { icon: Lock, title: "Your data is yours", text: "We never sell it. Moving to a free plan never deletes it. Owners decide who sees their records." },
];

// Grihox সম্পর্কে — কী, কাদের জন্য, কী বিশ্বাস করি; বানানো সংখ্যা বা ইতিহাস নয়
export default function AboutPage() {
  return (
    <HomeMotion>
      <section data-about-hero className="relative isolate overflow-hidden bg-sidebar">
        <Image src="/images/for/about.jpg" alt="" fill priority sizes="100vw" className="-z-20 object-cover" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-r from-sidebar via-sidebar/90 to-sidebar/50" />
        <HeroGroup className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-14 md:px-6 md:py-24">
          <HeroItem>
            <p className="text-sm font-semibold text-sidebar-accent">About Grihox</p>
          </HeroItem>
          <HeroItem className="max-w-3xl">
            <h1 className="text-4xl leading-tight font-bold tracking-tight text-sidebar-foreground sm:text-5xl">Built in Bangladesh, for everyone who lives in, owns or builds a home</h1>
          </HeroItem>
          <HeroItem className="max-w-2xl">
            <p className="text-base text-sidebar-foreground/85 sm:text-lg">গৃহ — home. Grihox brings the people around a home together on one honest platform, so finding, running and building property gets simpler for everyone.</p>
          </HeroItem>
        </HeroGroup>
      </section>

      <section data-about-mission className="bg-canvas bg-dots py-14 md:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 md:px-6 lg:grid-cols-2">
          <Reveal>
            <p className="text-sm font-semibold text-primary">Why we built Grihox</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Property in Bangladesh still runs on notebooks and phone calls</h2>
          </Reveal>
          <Reveal delay={0.1} className="flex flex-col gap-4 leading-relaxed text-foreground/90">
            <p>Rent is written by hand. Receipts get lost. A flat stays empty for weeks while a To-Let sign fades on the gate. A good electrician waits for calls that never come, and a family looking for a builder has nothing but word of mouth.</p>
            <p>Grihox puts all of this in one place. Owners manage their property properly. People looking for a home, a mistri, a truck or a builder find them directly. And because there is no middleman, nobody pays a commission.</p>
          </Reveal>
        </div>
      </section>

      <section data-about-groups className="relative isolate overflow-hidden bg-linear-to-br from-sidebar via-sidebar to-sidebar-end py-14 md:py-20">
        <div aria-hidden="true" className="absolute -top-24 -left-16 -z-10 h-80 w-80 rounded-full bg-sidebar-accent/15 blur-3xl" />
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 md:px-6">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold text-sidebar-accent">Who Grihox is for</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-sidebar-foreground sm:text-3xl">One platform, six kinds of people</h2>
            <p className="mt-2 text-sidebar-foreground/80">And everyone searching for a home, property or help — always free.</p>
          </Reveal>
          <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {GROUPS.map(({ icon: Icon, title, text, href }) => (
              <StaggerItem key={href} className="flex">
                <Link href={href} data-about-group={href} className="group flex flex-1 items-center gap-4 rounded-2xl border border-sidebar-foreground/15 bg-sidebar-foreground/[0.06] p-5 transition-colors hover:bg-sidebar-foreground/10">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold text-sidebar-foreground">{title}</span>
                    <span className="block text-sm text-sidebar-foreground/75">{text}</span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-sidebar-accent transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section data-about-values className="bg-linear-to-b from-primary-soft to-canvas py-14 md:py-20">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 md:px-6">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold text-primary">What we believe</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Four promises we build around</h2>
          </Reveal>
          <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map(({ icon: Icon, title, text }) => (
              <StaggerItem key={title} className="flex flex-col gap-3 rounded-2xl bg-surface p-5 shadow-card ring-1 ring-border">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="font-bold">{title}</h3>
                <p className="text-sm text-muted">{text}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="bg-canvas pb-14 md:pb-20">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <Reveal className="flex flex-col items-center gap-4 rounded-3xl bg-linear-to-br from-sidebar to-sidebar-end px-6 py-12 text-center text-sidebar-foreground shadow-2xl sm:px-12">
            <Heart className="h-8 w-8 text-sidebar-accent" aria-hidden="true" />
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Be part of Grihox</h2>
            <p className="max-w-xl text-sidebar-foreground/80">Join free today, or tell us what would make Grihox better for you.</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <LinkButton href="/register" variant="accent" size="lg">
                Get started free
              </LinkButton>
              <Link href="/contact" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-sidebar-foreground/30 px-5 font-semibold text-sidebar-foreground hover:bg-sidebar-foreground/10">
                Contact us
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </HomeMotion>
  );
}
