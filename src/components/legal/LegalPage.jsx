import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { COMPANY, LEGAL_UPDATED } from "@/lib/company";
import { cn } from "@/lib/cn";

// এখনো না দেওয়া তথ্য — হলুদ দাগে, যাতে চোখে পড়ে
export const Fact = ({ fact }) => (typeof fact === "string" ? fact : <span className={cn(fact.isPlaceholder && "rounded bg-warning-soft px-1 font-semibold text-warning-foreground")}>{fact.value}</span>);

// একটা অংশের লেখা — paragraph, তালিকা, বা দুটোই
const Body = ({ section }) => (
  <>
    {section.paras?.map((text) => (
      <p key={text.slice(0, 40)} className="leading-relaxed text-foreground/90">
        {text}
      </p>
    ))}
    {section.list && (
      <ul className="flex list-disc flex-col gap-2 pl-5 leading-relaxed text-foreground/90 marker:text-primary">
        {section.list.map((item) => (
          <li key={item.slice(0, 40)}>{item}</li>
        ))}
      </ul>
    )}
    {section.after?.map((text) => (
      <p key={text.slice(0, 40)} className="leading-relaxed text-foreground/90">
        {text}
      </p>
    ))}
  </>
);

// আইনি পাতার ছাঁচ — Privacy, Terms, Refund; বড় পর্দায় পাশে সূচি
const LegalPage = ({ pageKey, title, intro, sections, related }) => (
  <>
    <section data-legal={pageKey} className="relative isolate overflow-hidden bg-linear-to-br from-sidebar via-sidebar to-sidebar-end">
      <div aria-hidden="true" className="absolute -top-24 -right-16 -z-10 h-80 w-80 rounded-full bg-sidebar-accent/15 blur-3xl" />
      <div className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-16">
        <p className="text-sm font-semibold text-sidebar-accent">Legal</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-sidebar-foreground sm:text-4xl">{title}</h1>
        <p className="mt-3 max-w-2xl text-sidebar-foreground/85">{intro}</p>
        <p data-legal-updated className="mt-4 text-sm text-sidebar-foreground/70">
          Last updated: {LEGAL_UPDATED}
        </p>
      </div>
    </section>

    <div className="bg-canvas bg-dots">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 md:px-6 md:py-14 lg:flex-row lg:items-start">
        <nav aria-label="On this page" data-legal-toc className="rounded-2xl border border-border bg-surface p-4 shadow-card lg:sticky lg:top-24 lg:w-64 lg:shrink-0">
          <p className="text-xs font-bold tracking-wide text-muted uppercase">On this page</p>
          <ol className="mt-2 flex flex-col gap-1 text-sm">
            {sections.map((section, index) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="flex min-h-9 items-center gap-2 rounded-lg px-2 text-foreground/80 hover:bg-primary-soft hover:text-primary">
                  <span className="w-5 shrink-0 text-xs font-bold text-muted">{index + 1}</span>
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <article className="min-w-0 flex-1 rounded-3xl border border-border bg-surface p-5 shadow-card sm:p-8">
          <div className="flex flex-col gap-10">
            {sections.map((section, index) => (
              <section key={section.id} id={section.id} data-legal-section className="flex scroll-mt-24 flex-col gap-3">
                <h2 className="text-xl font-bold tracking-tight">
                  <span className="mr-2 text-primary">{index + 1}.</span>
                  {section.title}
                </h2>
                <Body section={section} />
              </section>
            ))}

            <section id="contact" data-legal-contact className="flex scroll-mt-24 flex-col gap-3 rounded-2xl bg-primary-soft p-5">
              <h2 className="text-lg font-bold">Contact us</h2>
              <p className="text-foreground/90">
                Questions about this page? Reach <Fact fact={COMPANY.legalName} /> ({COMPANY.brand}):
              </p>
              <ul className="flex flex-col gap-2 text-sm">
                <li className="flex items-center gap-2">
                  <Mail className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <Fact fact={COMPANY.email} />
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <Fact fact={COMPANY.phone} />
                </li>
                <li className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <Fact fact={COMPANY.address} />
                </li>
              </ul>
            </section>

            {related && (
              <p className="flex flex-wrap gap-x-4 gap-y-1 border-t border-border pt-5 text-sm">
                <span className="text-muted">Also read:</span>
                {related.map(({ label, href }) => (
                  <Link key={href} href={href} className="font-semibold text-primary hover:underline">
                    {label}
                  </Link>
                ))}
              </p>
            )}
          </div>
        </article>
      </div>
    </div>
  </>
);

export default LegalPage;
