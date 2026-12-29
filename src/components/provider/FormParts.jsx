import { Check } from "lucide-react";
import Card from "@/components/ui/Card";
import { cn } from "@/lib/cn";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

// ফর্মের এক একটা ভাগ — শিরোনাম, ছোট ব্যাখ্যা, তারপর ঘর
// icon দিলে নতুন চেহারা — উপরে হালকা সবুজ পট্টিতে icon আর শিরোনাম, নিচে হালকা সবুজ পটভূমি (সাদা ঘর আলাদা ফোটে)
export const Panel = ({ title, hint, icon: Icon, children }) => {
  if (!Icon) {
    return (
      <Card className="flex flex-col gap-4">
        <div>
          <h2 className="text-base font-bold">{title}</h2>
          {hint && <p className="mt-0.5 text-sm text-muted">{hint}</p>}
        </div>
        {children}
      </Card>
    );
  }
  return (
    <section data-panel className="overflow-hidden rounded-2xl border border-primary/12 bg-surface shadow-card">
      <header className="flex items-start gap-3 border-b border-primary/10 bg-linear-to-r from-primary-soft via-primary-soft/50 to-surface px-4 py-3.5 sm:px-5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-primary to-sidebar-end text-primary-foreground shadow-input">
          <Icon className="h-4.5 w-4.5" aria-hidden="true" />
        </span>
        <div className="min-w-0 pt-0.5">
          <h2 className="text-base leading-tight font-bold">{title}</h2>
          {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
        </div>
      </header>
      <div className="flex flex-col gap-4 bg-linear-to-b from-primary-soft/55 to-primary-soft/25 p-4 sm:p-5">{children}</div>
    </section>
  );
};

// উপরে ধাপের চিহ্ন — ①──②
// ৩টার বেশি ধাপ — ফোনে চলতি ধাপের নাম চিহ্নের নিচে আলাদা লাইনে, নইলে কেটে যায়
// lang "en" — English সংখ্যা আর লেখা (ইঞ্জিনিয়ারের portal)
export const Stepper = ({ steps, step, lang }) => {
  const number = (value) => (lang === "en" ? value : toBanglaNumber(value));
  // ৩টা বা বেশি ধাপে ফোনে নাম কেটে যায় — নিচে আলাদা লাইনে
  const isLong = steps.length > 2;
  return (
  <div className="flex flex-col gap-2">
  <ol data-stepper className="flex items-center gap-3" aria-label={lang === "en" ? "Steps" : "ধাপ"}>
    {steps.map((label, index) => {
      const isDone = index + 1 < step;
      const isCurrent = index + 1 === step;
      return (
        <li key={label} aria-current={isCurrent ? "step" : undefined} className={cn("flex min-w-0 items-center gap-2", index < steps.length - 1 && "flex-1")}>
          <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold", isDone || isCurrent ? "bg-primary text-primary-foreground" : "border border-border bg-surface text-muted")}>
            {isDone ? <Check className="h-4 w-4" aria-hidden="true" /> : number(index + 1)}
          </span>
          <span className={cn("truncate text-sm font-semibold", isCurrent ? "text-foreground" : "text-muted", (!isCurrent || isLong) && "hidden sm:inline")}>{label}</span>
          {index < steps.length - 1 && <span className={cn("h-0.5 min-w-6 flex-1 rounded-full", isDone ? "bg-primary" : "bg-border")} aria-hidden="true" />}
        </li>
      );
    })}
  </ol>
  {isLong && (
    <p className="text-sm font-semibold sm:hidden">
      {lang === "en" ? "Step" : "ধাপ"} {number(step)}/{number(steps.length)} · {steps[step - 1]}
    </p>
  )}
  </div>
  );
};
