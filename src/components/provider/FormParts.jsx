import { Check } from "lucide-react";
import Card from "@/components/ui/Card";
import { cn } from "@/lib/cn";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

// ফর্মের এক একটা ভাগ — শিরোনাম, ছোট ব্যাখ্যা, তারপর ঘর
export const Panel = ({ title, hint, children }) => (
  <Card className="flex flex-col gap-4">
    <div>
      <h2 className="text-base font-bold">{title}</h2>
      {hint && <p className="mt-0.5 text-sm text-muted">{hint}</p>}
    </div>
    {children}
  </Card>
);

// উপরে ধাপের চিহ্ন — ①──②
export const Stepper = ({ steps, step }) => (
  <ol data-stepper className="flex items-center gap-3" aria-label="ধাপ">
    {steps.map((label, index) => {
      const number = index + 1;
      const isDone = number < step;
      const isCurrent = number === step;
      return (
        <li key={label} aria-current={isCurrent ? "step" : undefined} className={cn("flex min-w-0 items-center gap-2", index < steps.length - 1 && "flex-1")}>
          <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold", isDone || isCurrent ? "bg-primary text-primary-foreground" : "border border-border bg-surface text-muted")}>
            {isDone ? <Check className="h-4 w-4" aria-hidden="true" /> : toBanglaNumber(number)}
          </span>
          <span className={cn("truncate text-sm font-semibold", isCurrent ? "text-foreground" : "text-muted", !isCurrent && "hidden sm:inline")}>{label}</span>
          {index < steps.length - 1 && <span className={cn("h-0.5 min-w-6 flex-1 rounded-full", isDone ? "bg-primary" : "bg-border")} aria-hidden="true" />}
        </li>
      );
    })}
  </ol>
);
