import Link from "next/link";
import { ArrowRight, Clock, LifeBuoy, Mail, MapPin, MessageCircle, Phone, Ticket } from "lucide-react";
import { HeroGroup, HeroItem, HomeMotion, Reveal, Stagger, StaggerItem } from "@/components/home/Motion";
import { Fact } from "@/components/legal/LegalPage";
import { COMPANY } from "@/lib/company";
import { SUPPORT_HOURS, SUPPORT_WHATSAPP } from "@/lib/support";

export const metadata = {
  title: "Contact Grihox — WhatsApp, email and phone",
  description: "Talk to the Grihox team on WhatsApp, by email or phone. Real people answer in Bangla or English.",
  alternates: { canonical: "/contact" },
};

const WHATSAPP_TEXT = "Hello, I need help with Grihox.";

// যোগাযোগের পথ — WhatsApp (env থেকে), email, phone; না থাকলে হলুদ দাগে placeholder
const Channel = ({ icon: Icon, title, text, children, href, cta, dataKey }) => (
  <StaggerItem data-contact-channel={dataKey} className="flex flex-col gap-3 rounded-2xl bg-surface p-6 shadow-card ring-1 ring-border">
    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
      <Icon className="h-5 w-5" aria-hidden="true" />
    </span>
    <h2 className="text-lg font-bold">{title}</h2>
    <p className="text-sm text-muted">{text}</p>
    <div className="mt-auto text-sm font-semibold">{children}</div>
    {href && (
      <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">
        {cta}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </a>
    )}
  </StaggerItem>
);

// যোগাযোগ — সত্যিকারের মানুষ, বাংলা বা English; ঠিকানা আর নম্বর company.js থেকে
export default function ContactPage() {
  const whatsappHref = SUPPORT_WHATSAPP ? `https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent(WHATSAPP_TEXT)}` : null;
  const emailHref = COMPANY.email.isPlaceholder ? null : `mailto:${COMPANY.email.value}`;
  const phoneHref = COMPANY.phone.isPlaceholder ? null : `tel:${COMPANY.phone.value.replace(/[^\d+]/g, "")}`;

  return (
    <HomeMotion>
      <section data-contact-hero className="relative isolate overflow-hidden bg-linear-to-br from-sidebar via-sidebar to-sidebar-end">
        <div aria-hidden="true" className="absolute -top-24 -right-16 -z-10 h-80 w-80 rounded-full bg-sidebar-accent/15 blur-3xl" />
        <HeroGroup className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-14 md:px-6 md:py-20">
          <HeroItem>
            <p className="text-sm font-semibold text-sidebar-accent">Contact us</p>
          </HeroItem>
          <HeroItem className="max-w-3xl">
            <h1 className="text-4xl leading-tight font-bold tracking-tight text-sidebar-foreground sm:text-5xl">Talk to a real person</h1>
            <p className="mt-3 max-w-2xl text-base text-sidebar-foreground/85 sm:text-lg">Questions, problems or ideas — our team answers in Bangla or English. যেকোনো প্রশ্নে আমাদের লিখুন।</p>
          </HeroItem>
          <HeroItem>
            <p className="inline-flex items-center gap-2 rounded-full bg-sidebar-foreground/10 px-3 py-1.5 text-sm font-medium text-sidebar-foreground">
              <Clock className="h-4 w-4 text-sidebar-accent" aria-hidden="true" />
              {SUPPORT_HOURS} · usually within a few hours
            </p>
          </HeroItem>
        </HeroGroup>
      </section>

      <section className="bg-canvas bg-dots py-14 md:py-20">
        <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 md:px-6">
          <Stagger className="grid gap-4 md:grid-cols-3">
            <Channel dataKey="whatsapp" icon={MessageCircle} title="WhatsApp" text="The fastest way to reach us. Send a message, a screenshot or a voice note." href={whatsappHref} cta="Message us on WhatsApp">
              {!whatsappHref && <span className="rounded bg-warning-soft px-1.5 py-0.5 text-warning-foreground">Coming soon</span>}
            </Channel>
            <Channel dataKey="email" icon={Mail} title="Email" text="For longer questions, partnerships or anything that needs a file." href={emailHref} cta="Send an email">
              <Fact fact={COMPANY.email} />
            </Channel>
            <Channel dataKey="phone" icon={Phone} title="Phone" text="Prefer to talk? Call us during support hours." href={phoneHref} cta="Call us">
              <Fact fact={COMPANY.phone} />
            </Channel>
          </Stagger>

          <div className="grid gap-4 lg:grid-cols-2">
            <Reveal className="flex flex-col gap-3 rounded-2xl bg-linear-to-br from-sidebar to-sidebar-end p-6 text-sidebar-foreground shadow-2xl">
              <Ticket className="h-7 w-7 text-sidebar-accent" aria-hidden="true" />
              <h2 className="text-lg font-bold">Already using Grihox?</h2>
              <p className="text-sm text-sidebar-foreground/80">Open &quot;Need help?&quot; in your dashboard to send a support ticket. We can see your account and answer faster, and you get the reply right there.</p>
              <Link href="/login" className="mt-auto inline-flex min-h-11 w-fit items-center gap-2 rounded-xl bg-accent px-4 text-sm font-semibold text-accent-foreground hover:opacity-90">
                Sign in to get help
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Reveal>
            <Reveal delay={0.1} className="flex flex-col gap-3 rounded-2xl bg-surface p-6 shadow-card ring-1 ring-border">
              <LifeBuoy className="h-7 w-7 text-primary" aria-hidden="true" />
              <h2 className="text-lg font-bold">Find an answer now</h2>
              <p className="text-sm text-muted">Plans, payments, To-Let, Buy &amp; Sell and every portal — most questions are already answered in the Help Center.</p>
              <Link href="/help" className="mt-auto inline-flex min-h-11 w-fit items-center gap-2 rounded-xl bg-primary-soft px-4 text-sm font-semibold text-primary hover:bg-border">
                Open the Help Center
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Reveal>
          </div>

          <Reveal data-contact-address className="flex flex-col items-start gap-3 rounded-2xl bg-primary-soft p-6 sm:flex-row sm:items-center">
            <MapPin className="h-6 w-6 shrink-0 text-primary" aria-hidden="true" />
            <div className="min-w-0">
              <p className="font-bold">
                <Fact fact={COMPANY.legalName} />
              </p>
              <p className="text-sm text-muted">
                <Fact fact={COMPANY.address} />
              </p>
            </div>
          </Reveal>
        </div>
      </section>
    </HomeMotion>
  );
}
