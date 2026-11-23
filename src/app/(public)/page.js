import Image from "next/image";
import { ArrowRight, BellRing, Megaphone, ReceiptText, Search, Store, Users, Wallet } from "lucide-react";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import LinkButton from "@/components/ui/LinkButton";
import { PORTALS } from "@/lib/portals";

const features = [
  {
    icon: Store,
    title: "Houses, markets and shops",
    text: "Flats, shops and offices in one place — a house, a market or a shopping complex, each unit with its own rent.",
  },
  {
    icon: Users,
    title: "Tenants and members",
    text: "Family, bachelor, sublet, office or shop. See who is in which unit, since when, and everything you handed over.",
  },
  {
    icon: Wallet,
    title: "Rent tracking",
    text: "See at a glance who paid, who paid part, who has not paid, and how much is still due this month.",
  },
  {
    icon: ReceiptText,
    title: "Monthly receipts",
    text: "Create every bill with one click, then send receipts on WhatsApp instead of writing on paper.",
  },
  {
    icon: BellRing,
    title: "Shared ownership",
    text: "Own a house or market with family? Every owner sees the same live status and their own share.",
  },
  {
    icon: Megaphone,
    title: "Free To-Let listings",
    text: "Post a vacant flat or shop in one tap. Tenants call or WhatsApp you directly, and it closes itself once rented.",
  },
];

const steps = [
  { title: "Add your house", text: "Enter your floors and flats. HouseOne creates the list for you." },
  { title: "Add your tenants", text: "Fill it in yourself, or send a form link for the tenant to complete." },
  { title: "Collect rent and send receipts", text: "Create all bills with one click every month and track what comes in." },
];

export default function HomePage() {
  return (
    <>
      {/* ===== Hero ===== */}
      <section className="relative isolate overflow-hidden bg-sidebar">
        <Image src="/images/dashboard/dahsboard1.jpg" alt="" fill priority sizes="100vw" className="-z-20 object-cover object-[72%_60%]" />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-sidebar via-sidebar/90 to-sidebar/30" />

        <div className="mx-auto max-w-6xl px-4 py-14 md:px-6 md:py-24">
          <div className="max-w-xl">
            <Badge className="bg-sidebar-foreground/15 text-sidebar-foreground">For house and market owners in Bangladesh</Badge>
            <h1 className="mt-4 text-4xl leading-tight font-bold tracking-tight text-sidebar-foreground sm:text-5xl">
              Your flats, shops and rent in <span className="text-sidebar-accent">one dashboard</span>
            </h1>
            <p className="mt-4 text-base text-sidebar-foreground/90 sm:text-lg">
              Stop keeping rent in notebooks. Track every flat and shop, see who has not paid, send receipts from your phone, and post vacant units on To-Let for free.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <LinkButton href="/register?as=owner" size="lg" variant="accent">
                Start Free for 1 Month
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </LinkButton>
              <LinkButton href="/to-let" size="lg" variant="outline">
                <Search className="h-4 w-4" aria-hidden="true" />
                Find To-Let
              </LinkButton>
            </div>
            <p className="mt-3 text-sm text-sidebar-foreground/85">All features are free for your first month.</p>
          </div>
        </div>
      </section>

      {/* ===== সবার জন্য জায়গা ===== */}
      <section data-everyone className="py-14 md:py-20">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold tracking-tight">HouseOne-এ সবার জন্য জায়গা</h2>
            <p className="mt-2 text-muted">বাড়ির হিসাব রাখুন, কাছের মিস্ত্রি খুঁজুন — অথবা নিজেই সেবা দিন।</p>
          </div>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PORTALS.map(({ key, title, hint, icon: Icon, ready, join, find }) => (
              <li key={key} className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5 shadow-card">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="flex flex-wrap items-center gap-2 font-semibold">
                    {title}
                    {!ready && <span className="rounded-full bg-warning-soft px-2 py-0.5 text-xs font-semibold text-warning-foreground">শিগগির</span>}
                  </span>
                  <span className="mt-1 block text-sm text-muted">{hint}</span>
                </span>
                <span className="mt-auto flex flex-wrap gap-2">
                  <LinkButton href={join} size="sm" variant={ready ? "primary" : "outline"}>
                    {ready ? "যোগ দিন" : "আগাম নাম লেখান"}
                  </LinkButton>
                  {find && (
                    <LinkButton href={find} size="sm" variant="ghost">
                      খুঁজুন
                    </LinkButton>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ===== Features ===== */}
      <section id="features" className="scroll-mt-20 py-14 md:py-20">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight">Everything a house or market owner needs to remember</h2>
            <p className="mt-3 text-muted">The work you do in a notebook today, done for you every month.</p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, text }) => (
              <Card key={title}>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft">
                  <Icon className="h-6 w-6 text-primary" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-muted">{text}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ===== How it works ===== */}
      <section id="how-it-works" className="scroll-mt-20 bg-surface py-14 md:py-20">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight">Start in three simple steps</h2>
            <p className="mt-3 text-muted">No training needed. If you can use WhatsApp, you can use HouseOne.</p>
          </div>

          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {steps.map(({ title, text }, index) => (
              <li key={title} className="flex gap-4 md:flex-col">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-semibold">{title}</h3>
                  <p className="mt-1 text-sm text-muted">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ===== Call to action ===== */}
      <section className="py-14 md:py-20">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="rounded-3xl bg-linear-to-r from-sidebar to-primary px-6 py-10 text-center md:py-14">
            <h2 className="text-3xl font-bold tracking-tight text-sidebar-foreground">
              Ready to leave the rent notebook behind?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sidebar-foreground/80">
              Try every feature free for one month. Add as many houses and flats as you need.
            </p>
            <LinkButton href="/register?as=owner" size="lg" variant="accent" className="mt-6">
              Create Your Free Account
            </LinkButton>
          </div>
        </div>
      </section>
    </>
  );
}
