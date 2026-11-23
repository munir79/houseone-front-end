import { Clock } from "lucide-react";
import WaitlistForm from "@/components/public/WaitlistForm";
import LinkButton from "@/components/ui/LinkButton";

// যে খোঁজার পাতা এখনো চালু হয়নি — কী আসছে, খবর পাওয়ার ইমেইল, আর সেবাদাতার আগাম নাম লেখানো
const ComingSoonFind = ({ kind, eyebrow, title, intro, items, providerTitle, providerText }) => (
  <>
    <section className="bg-sidebar">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-10 md:px-6 md:py-14">
        <p className="flex items-center gap-1.5 text-sm font-semibold text-sidebar-accent">
          <Clock className="h-4 w-4" aria-hidden="true" />
          {eyebrow} · শিগগির আসছে
        </p>
        <h1 className="max-w-2xl text-3xl leading-tight font-bold tracking-tight text-sidebar-foreground sm:text-4xl">{title}</h1>
        <p className="max-w-2xl text-sm text-sidebar-foreground/90 sm:text-base">{intro}</p>
      </div>
    </section>

    <div data-coming-soon={kind} className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 md:px-6 md:py-8">
      <section className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 md:p-6">
        <h2 className="text-base font-bold">এখানে যা পাবেন</h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {items.map((item) => (
            <li key={item} className="rounded-xl bg-background px-3 py-2.5 text-sm">
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 md:p-6">
        <h2 className="text-base font-bold">চালু হলে আমাকে জানান</h2>
        <WaitlistForm kind={kind} role="searcher" />
      </section>

      <section className="flex flex-col items-center gap-2 rounded-2xl border border-border bg-surface px-4 py-6 text-center">
        <p className="font-semibold">{providerTitle}</p>
        <p className="text-sm text-muted">{providerText}</p>
        <LinkButton href={`/join/${kind}`} variant="outline" size="sm" className="mt-1">
          আগাম নাম লেখান
        </LinkButton>
      </section>
    </div>
  </>
);

export default ComingSoonFind;
