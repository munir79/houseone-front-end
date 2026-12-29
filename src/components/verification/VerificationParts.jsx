"use client";

import { AlertTriangle, BadgeCheck, CircleDashed, Clock3, FileText, IdCard, RotateCcw, ShieldCheck, Upload } from "lucide-react";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { EXPIRY_WARN_DAYS, VERIFY_UI } from "@/lib/verificationDocs";

export const shortDate = (value, lang = "en") => {
  const ui = VERIFY_UI[lang];
  const date = new Date(new Date(value).getTime() + 6 * 3600000);
  return ui.number(`${date.getUTCDate()} ${ui.months[date.getUTCMonth()]} ${date.getUTCFullYear()}`);
};
const daysUntil = (value, now) => Math.ceil((new Date(value).getTime() - now) / 86400000);

const STATUS = {
  none: { icon: CircleDashed, className: "bg-background text-muted ring-border" },
  pending: { icon: Clock3, className: "bg-info-soft text-info-foreground ring-info/25" },
  verified: { icon: BadgeCheck, className: "bg-success-soft text-success-foreground ring-success/25" },
  rejected: { icon: AlertTriangle, className: "bg-danger-soft text-danger-foreground ring-danger/25" },
  expired: { icon: AlertTriangle, className: "bg-warning-soft text-warning-foreground ring-warning/30" },
};

// অবস্থা — রং ছাড়াও icon আর লেখা
export const StatusChip = ({ status, lang = "en" }) => {
  const { icon: Icon, className } = STATUS[status];
  const label = VERIFY_UI[lang].status[status];
  return (
    <span data-doc-status={status} className={cn("inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1", className)}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </span>
  );
};

// কোন বোতাম — অবস্থা দেখে
const actionOf = (doc, ui) => {
  if (doc.status === "none") return { label: ui.upload, icon: Upload, variant: doc.isOptional ? "secondary" : "primary" };
  if (doc.status === "rejected") return { label: ui.sendAgain, icon: RotateCcw, variant: "primary" };
  if (doc.status === "expired") return { label: ui.sendNew, icon: Upload, variant: "primary" };
  return { label: doc.hasExpiry && doc.status === "verified" ? ui.sendNew : ui.change, icon: RotateCcw, variant: "secondary" };
};

// একটা কাগজ — নাম, অবস্থা, কী অবস্থায় আছে তার এক লাইন, আর বোতাম
export const DocCard = ({ doc, text, now, isOptional = false, onUpload, onWithdraw, lang = "en" }) => {
  const ui = VERIFY_UI[lang];
  const date = (value) => shortDate(value, lang);
  const action = actionOf({ ...doc, isOptional }, ui);
  const ActionIcon = action.icon;
  const Icon = doc.key === "nid" ? IdCard : FileText;
  const left = doc.expiresAt ? daysUntil(doc.expiresAt, now) : null;
  const isExpiringSoon = doc.status === "verified" && left !== null && left <= EXPIRY_WARN_DAYS;

  return (
    <li data-doc={doc.key} className={cn("@container flex flex-col gap-3 rounded-2xl border bg-surface p-4 shadow-card", doc.status === "verified" ? "border-success/30" : doc.status === "rejected" ? "border-danger/30" : "border-border")}>
      <div className="flex items-start gap-3">
        <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl", doc.status === "verified" ? "bg-success-soft text-success-foreground" : "bg-primary-soft text-primary")}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          {/* অবস্থা নামের পাশে — জায়গা কম হলে নিচের লাইনে, লেখা সরু হয় না */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
            <h3 className="font-bold">{text.name}</h3>
            {doc.recommended && doc.group === "professional" && doc.status === "none" && !isOptional && <span className="rounded bg-accent/25 px-1.5 py-0.5 text-[11px] font-bold text-primary">{ui.forYou}</span>}
            {isOptional && <span data-doc-optional className="rounded bg-background px-1.5 py-0.5 text-[11px] font-semibold text-muted ring-1 ring-border">{ui.optional}</span>}
            <span className="basis-full @md:ml-auto @md:basis-auto">
              <StatusChip status={doc.status} lang={lang} />
            </span>
          </div>
          <p className="mt-0.5 text-sm text-muted">{text.hint}</p>
        </div>
      </div>

      {/* এখন কী অবস্থা — এক লাইনে */}
      {doc.status === "pending" && (
        <p className="flex items-start gap-2 rounded-lg bg-info-soft/60 px-3 py-2 text-sm text-info-foreground">
          <Clock3 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {ui.sent(date(doc.submittedAt))}
        </p>
      )}
      {doc.status === "verified" && (
        <p className={cn("flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg px-3 py-2 text-sm", isExpiringSoon ? "bg-warning-soft/70 text-warning-foreground" : "bg-success-soft/60 text-success-foreground")}>
          <span className="font-semibold tabular-nums">•••• {ui.number(doc.last4)}</span>
          <span>{ui.verifiedOn(date(doc.reviewedAt))}</span>
          {doc.expiresAt && <span>{isExpiringSoon ? ui.endsIn(left) : ui.validUntil(date(doc.expiresAt))}</span>}
        </p>
      )}
      {doc.status === "rejected" && (
        <p data-doc-reason className="rounded-lg bg-danger-soft/70 px-3 py-2 text-sm text-danger-foreground">
          <span className="font-semibold">{ui.why}</span>
          {doc.reason}
        </p>
      )}
      {doc.status === "expired" && <p className="rounded-lg bg-warning-soft/70 px-3 py-2 text-sm text-warning-foreground">{ui.endedOn(date(doc.expiresAt))}</p>}

      <div className="flex flex-wrap justify-end gap-2">
        {doc.status === "pending" && (
          <Button variant="ghost" size="sm" data-doc-withdraw onClick={() => onWithdraw(doc)}>
            {ui.takeBack}
          </Button>
        )}
        <Button variant={action.variant} size="sm" data-doc-upload onClick={() => onUpload(doc)}>
          <ActionIcon className="h-4 w-4" aria-hidden="true" />
          {action.label}
        </Button>
      </div>
    </li>
  );
};

// উপরের দুই ধাপ — NID, তারপর পেশার একটা কাগজ
export const RuleStep = ({ index, title, done, pending, detail, points, lang = "en" }) => (
  <li data-rule-step={index} className={cn("flex items-center gap-3 rounded-xl border px-3 py-2.5", done ? "border-sidebar-accent/40 bg-sidebar-accent/12" : "border-sidebar-foreground/15 bg-sidebar-foreground/8")}>
    <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold", done ? "bg-sidebar-accent text-sidebar" : "bg-sidebar-foreground/12 text-sidebar-foreground")}>{done ? <ShieldCheck className="h-4 w-4" aria-hidden="true" /> : VERIFY_UI[lang].number(index)}</span>
    <span className="min-w-0 flex-1">
      <span className="block text-sm font-semibold text-sidebar-foreground">{title}</span>
      <span className="block text-xs text-sidebar-foreground/70">{done ? VERIFY_UI[lang].done : pending ? VERIFY_UI[lang].checking : detail}</span>
    </span>
    {points}
  </li>
);
