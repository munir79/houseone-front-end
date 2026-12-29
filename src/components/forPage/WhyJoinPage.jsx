import Image from "next/image";
import { ArrowRight, Check, ChevronDown, X } from "lucide-react";
import { HeroGroup, HeroItem, HomeMotion, Reveal, Stagger, StaggerItem } from "@/components/home/Motion";
import { JoinCta } from "@/components/home/OwnerCta";
import LinkButton from "@/components/ui/LinkButton";

const Title = ({ eyebrow, title, text, dark = false, center = true }) => (
  <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-xl"}>
    {eyebrow && <p className={dark ? "text-sm font-semibold text-sidebar-accent" : "text-sm font-semibold text-primary"}>{eyebrow}</p>}
    <h2 className={dark ? "mt-1 text-2xl font-bold tracking-tight text-sidebar-foreground sm:text-3xl" : "mt-1 text-2xl font-bold tracking-tight sm:text-3xl"}>{title}</h2>
    {text && <p className={dark ? "mt-2 text-sidebar-foreground/80" : "mt-2 text-muted"}>{text}</p>}
  </div>
);

// "কেন যোগ দেবেন" পাতার ছাঁচ — বাড়ি, মার্কেট, সমিতি, মিস্ত্রি, গাড়ি, engineer সবাই এটা দিয়ে; লেখা আর ছবি শুধু পাতার নিজের
// page = { key, hero, problems, features, showcase, steps, pricing, faq, cta, labels }
const WhyJoinPage = ({ page }) => {
  const { hero, problems, features, showcase, steps, pricing, faq, cta, labels } = page;
  return (
    <HomeMotion>
      {/* ===== Hero ===== */}
      {/* ছবি আলাদা ঘরে কাটা — "কেন যোগ দেবেন" বাক্স hero র নিচে বেরোতে পারে */}
      <section data-for-hero={page.key} className="relative isolate bg-sidebar">
        <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
          <Image src={hero.image} alt="" fill priority sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-linear-to-r from-sidebar via-sidebar/90 to-sidebar/45" />
        </div>
        <HeroGroup className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-14 md:px-6 md:py-24">
          <HeroItem>
            <p className="inline-flex items-center gap-2 rounded-full bg-sidebar-foreground/10 px-3 py-1 text-sm font-semibold text-sidebar-accent">
              <hero.icon className="h-4 w-4" aria-hidden="true" />
              {hero.eyebrow}
            </p>
          </HeroItem>
          <HeroItem className="max-w-3xl">
            <h1 className="text-4xl leading-tight font-bold tracking-tight text-sidebar-foreground sm:text-5xl">{hero.title}</h1>
            <p className="mt-4 max-w-2xl text-base text-sidebar-foreground/85 sm:text-lg">{hero.text}</p>
          </HeroItem>
          <HeroItem className="flex flex-col gap-3 sm:flex-row">
            {/* মূল button — আলো জ্বলে; mouse রাখলে প্রথম চারটা সুবিধা */}
            <JoinCta filled label={hero.primary.label} href={hero.primary.href} icon={<hero.icon />} tipTitle={labels.joinTip} reasons={features.slice(0, 4).map(({ title }) => title)} dataKey={page.key} />
            {hero.secondary && (
              <LinkButton href={hero.secondary.href} size="lg" className="border border-sidebar-foreground/30 bg-sidebar-foreground/10! text-sidebar-foreground! hover:bg-sidebar-foreground/20!">
                {hero.secondary.label}
              </LinkButton>
            )}
          </HeroItem>
          <HeroItem>
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {hero.ticks.map((tick) => (
                <li key={tick} className="inline-flex items-center gap-2 text-sm font-medium text-sidebar-foreground/90">
                  <Check className="h-4 w-4 text-sidebar-accent" aria-hidden="true" />
                  {tick}
                </li>
              ))}
            </ul>
          </HeroItem>
        </HeroGroup>
      </section>

      {/* ===== আগে আর পরে ===== */}
      <section data-for-problems className="bg-canvas bg-dots py-14 md:py-20">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 md:px-6">
          <Reveal>
            <Title eyebrow={labels.problemsEyebrow} title={labels.problemsTitle} />
          </Reveal>
          <Stagger className="grid gap-4 md:grid-cols-2">
            {problems.map(({ before, after }) => (
              <StaggerItem key={before} className="flex flex-col overflow-hidden rounded-2xl bg-surface shadow-card ring-1 ring-border">
                <p className="flex items-start gap-3 bg-danger-soft/60 px-5 py-4 text-sm font-medium text-danger-foreground">
                  <X className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {before}
                </p>
                <p className="flex items-start gap-3 px-5 py-4 text-sm">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>
                    <span className="font-semibold">{labels.withGrihox} </span>
                    {after}
                  </span>
                </p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* ===== সুবিধা ===== */}
      <section data-for-features className="relative isolate overflow-hidden bg-linear-to-br from-sidebar via-sidebar to-sidebar-end py-14 md:py-20">
        <div aria-hidden="true" className="absolute -top-24 -right-20 -z-10 h-96 w-96 rounded-full bg-sidebar-accent/15 blur-3xl" />
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 md:px-6">
          <Reveal>
            <Title dark eyebrow={labels.featuresEyebrow} title={labels.featuresTitle} text={labels.featuresText} />
          </Reveal>
          <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, text }) => (
              <StaggerItem key={title} className="flex flex-col gap-3 rounded-2xl border border-sidebar-foreground/15 bg-sidebar-foreground/[0.06] p-5 backdrop-blur-sm">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="text-base font-bold text-sidebar-foreground">{title}</h3>
                <p className="text-sm text-sidebar-foreground/80">{text}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* ===== এক ঝলকে দেখা ===== */}
      {showcase && (
        <section data-for-showcase className="relative isolate overflow-hidden bg-linear-to-b from-primary-soft to-canvas py-14 md:py-20">
          <div aria-hidden="true" className="absolute top-10 -left-32 -z-10 h-96 w-96 rounded-full bg-accent/25 blur-3xl" />
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 md:px-6 lg:grid-cols-2">
            <div className="flex flex-col gap-5">
              <Reveal>
                <Title center={false} eyebrow={showcase.eyebrow} title={showcase.title} text={showcase.text} />
              </Reveal>
              <ul className="flex flex-col gap-2.5">
                {showcase.points.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
            </div>
            <Reveal delay={0.15}>{showcase.visual}</Reveal>
          </div>
        </section>
      )}

      {/* ===== কীভাবে শুরু ===== */}
      <section data-for-steps className="bg-surface bg-dots py-14 md:py-20">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 md:px-6">
          <Reveal>
            <Title eyebrow={labels.stepsEyebrow} title={labels.stepsTitle} />
          </Reveal>
          <Stagger as="ol" className="grid gap-4 md:grid-cols-3">
            {steps.map((step, index) => (
              <StaggerItem key={step.title} className="flex flex-col gap-2 rounded-2xl border border-border bg-surface p-5 shadow-card">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-base font-bold text-primary-foreground">{index + 1}</span>
                <h3 className="text-base font-bold">{step.title}</h3>
                <p className="text-sm text-muted">{step.text}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* ===== দাম ===== */}
      <section data-for-pricing className="bg-linear-to-b from-canvas to-primary-soft py-14 md:py-20">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 md:px-6">
          <Reveal>
            <Title eyebrow={labels.pricingEyebrow} title={pricing.title} text={pricing.text} />
          </Reveal>
          <Stagger className={`grid gap-4 ${pricing.plans.length > 3 ? "sm:grid-cols-2 lg:grid-cols-4" : pricing.plans.length === 1 ? "mx-auto w-full max-w-md" : "md:grid-cols-3"}`}>
            {pricing.plans.map((plan) => (
              <StaggerItem key={plan.name} className={plan.featured ? "relative flex flex-col gap-3 rounded-2xl bg-linear-to-br from-sidebar to-sidebar-end p-6 text-sidebar-foreground shadow-2xl" : "flex flex-col gap-3 rounded-2xl bg-surface p-6 shadow-card ring-1 ring-border"}>
                {plan.badge && <span className="absolute -top-3 left-6 rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">{plan.badge}</span>}
                <p className={plan.featured ? "text-sm font-semibold text-sidebar-accent" : "text-sm font-semibold text-primary"}>{plan.name}</p>
                <p className="text-3xl font-bold">
                  {plan.price}
                  {plan.per && <span className={plan.featured ? "text-sm font-medium text-sidebar-foreground/70" : "text-sm font-medium text-muted"}> {plan.per}</span>}
                </p>
                <ul className="flex flex-1 flex-col gap-2">
                  {plan.points.map((point) => (
                    <li key={point} className={plan.featured ? "flex items-start gap-2 text-sm text-sidebar-foreground/90" : "flex items-start gap-2 text-sm"}>
                      <Check className={plan.featured ? "mt-0.5 h-4 w-4 shrink-0 text-sidebar-accent" : "mt-0.5 h-4 w-4 shrink-0 text-primary"} aria-hidden="true" />
                      {point}
                    </li>
                  ))}
                </ul>
              </StaggerItem>
            ))}
          </Stagger>
          <div className="flex justify-center">
            <LinkButton href={pricing.href} variant="secondary">
              {labels.fullPricing}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </LinkButton>
          </div>
        </div>
      </section>

      {/* ===== প্রশ্ন ===== */}
      <section data-for-faq className="bg-primary-soft py-14 md:py-20">
        <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 md:px-6">
          <Title title={labels.faqTitle} />
          <div className="flex flex-col gap-2">
            {faq.map(([question, answer]) => (
              <details key={question} className="group rounded-2xl border border-border bg-surface px-4 shadow-card [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 font-semibold">
                  {question}
                  <ChevronDown className="h-5 w-5 shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <p className="pb-4 text-sm text-muted">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ===== শেষ ===== */}
      <section className="bg-primary-soft pb-14 md:pb-20">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <Reveal className="relative isolate overflow-hidden rounded-3xl bg-sidebar px-6 py-14 text-center text-sidebar-foreground shadow-2xl sm:px-12 md:py-20">
            <Image src={cta.image} alt="" fill sizes="(min-width: 1152px) 1152px, 100vw" className="-z-20 object-cover" />
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-br from-sidebar/95 via-sidebar/85 to-sidebar-end/70" />
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{cta.title}</h2>
            <p className="mx-auto mt-2 max-w-xl text-sidebar-foreground/80">{cta.text}</p>
            <div className="mt-6 flex justify-center">
              <LinkButton href={hero.primary.href} variant="accent" size="lg" data-for-cta>
                {cta.button}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </LinkButton>
            </div>
          </Reveal>
        </div>
      </section>
    </HomeMotion>
  );
};

export default WhyJoinPage;
