"use client";

import { Suspense, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { EyeOff, ExternalLink, Flag, MessageSquareWarning, ShieldCheck, ShieldOff, Star, Undo2, UserRound } from "lucide-react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import Skeleton from "@/components/ui/Skeleton";
import Textarea from "@/components/ui/Textarea";
import { cn } from "@/lib/cn";
import { engineerPath } from "@/lib/engineerOptions";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { mistriPath } from "@/lib/mistriOptions";
import { vehiclePath } from "@/lib/vehicleOptions";
import { useActOnReportMutation, useGetStaffMeQuery, useGetStaffReportsQuery } from "@/redux/api/staffApi";

const TABS = [
  { key: "profiles", label: "Profiles", icon: UserRound },
  { key: "posts", label: "Posts", icon: Flag },
  { key: "reviews", label: "Flagged reviews", icon: MessageSquareWarning },
];
const VIEW_LABELS = { profiles: ["Needs review", "Suspended"], posts: ["Needs review", "Removed"], reviews: ["Needs review", "Resolved"] };
// সব জায়গার রিপোর্টের কারণ — এক জায়গায় পড়ার মতো
const REASON_LABELS = {
  no_answer: "Doesn't answer / wrong number",
  bad_behavior: "Bad behaviour",
  fraud: "Fraud or took money",
  fake: "Fake profile",
  other: "Other",
  Rented: "Already rented",
  Wrong: "Wrong info or photos",
  Fraud: "Fraud or broker",
  Other: "Other",
  sold: "Already sold",
  wrong: "Wrong info or photos",
};
const PROFILE_PATH = { mistri: mistriPath, vehicle: vehiclePath, engineer: engineerPath };
// প্রতিটা কাজ — নাম, দলের খাতার জন্য কী লিখতে বলা, button এর ধরন
const ACTIONS = {
  clear: { label: "Clear — it's fine", hint: "Why are these reports wrong?", icon: ShieldCheck, variant: "secondary" },
  suspend: { label: "Suspend", hint: "Reason — the provider sees this", icon: ShieldOff, variant: "danger" },
  restore: { label: "Restore", hint: "Why is it OK now?", icon: Undo2, variant: "secondary" },
  dismiss: { label: "Dismiss reports", hint: "Why is this post fine?", icon: ShieldCheck, variant: "secondary" },
  remove: { label: "Remove post", hint: "Reason — the owner sees this", icon: EyeOff, variant: "danger" },
  hide: { label: "Hide review", hint: "Why is this review fake?", icon: EyeOff, variant: "danger" },
  keep: { label: "Keep review", hint: "Why does it stay?", icon: ShieldCheck, variant: "secondary" },
};

const dateText = (value) => new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

const Reasons = ({ reasons }) => (
  <p className="flex flex-wrap gap-1.5">
    {Object.entries(reasons).map(([reason, count]) => (
      <span key={reason} className="rounded-full bg-danger-soft px-2 py-0.5 text-xs font-semibold text-danger-foreground">
        {REASON_LABELS[reason] ?? reason} · {count}
      </span>
    ))}
  </p>
);

const Notes = ({ notes }) =>
  notes?.length > 0 && (
    <ul className="flex flex-col gap-1">
      {notes.map(({ note, at }) => (
        <li key={`${note}-${at}`} className="rounded-lg bg-canvas px-3 py-2 text-xs text-muted">
          “{note}” <span className="text-muted/70">· {dateText(at)}</span>
        </li>
      ))}
    </ul>
  );

const Row = ({ children, actions, onAct, dataKey }) => (
  <li data-report-row={dataKey} className="flex flex-col gap-3 rounded-2xl bg-surface p-4 shadow-card ring-1 ring-border sm:flex-row sm:items-start">
    <div className="flex min-w-0 flex-1 flex-col gap-2">{children}</div>
    <div className="flex shrink-0 flex-wrap gap-2 sm:flex-col sm:items-stretch">
      {actions.map((action) => {
        const { label, icon: Icon, variant } = ACTIONS[action];
        return (
          <Button key={action} size="sm" variant={variant} data-report-action={action} onClick={() => onAct(action)}>
            <Icon className="h-4 w-4" aria-hidden="true" />
            {label}
          </Button>
        );
      })}
    </div>
  </li>
);

// রিপোর্ট ও পোস্ট নিয়ন্ত্রণ — profile, পোস্ট আর flag করা review; প্রতিটা সিদ্ধান্তে কারণ
const ReportsBoard = () => {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const tab = TABS.some(({ key }) => key === params.get("tab")) ? params.get("tab") : "profiles";
  const view = params.get("view") === "handled" ? "handled" : "open";
  const { data, isFetching } = useGetStaffReportsQuery({ tab, view });
  const [act, { isLoading }] = useActOnReportMutation();
  // suspend আর restore শুধু super admin — support দল শুধু clear করতে পারে
  const isSuper = useGetStaffMeQuery().data?.data?.staffRole === "super";
  const profileActions = (row) => (view === "handled" || row.hiddenReason === "suspended" ? ["restore"] : ["clear", "suspend"]).filter((action) => isSuper || action === "clear");
  const [ask, setAsk] = useState(null);
  const [reason, setReason] = useState("");
  const result = data?.data;
  const counts = result?.counts;

  const go = (changes) => {
    const next = new URLSearchParams(params.toString());
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    router.push(`${pathname}?${next.toString()}`, { scroll: false });
  };

  const confirm = async () => {
    try {
      await act({ area: ask.area, kind: ask.kind, id: ask.id, action: ask.action, reason }).unwrap();
      toast.success("Done — written to the team log");
      setAsk(null);
      setReason("");
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't do that. Please try again."));
    }
  };

  const open = (area, row, action) => {
    setReason("");
    setAsk({ area, kind: row.kind, id: row.id, action, title: row.name ?? row.title ?? `${row.kindLabel} review` });
  };

  return (
    <div data-staff-reports className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
        <p className="text-sm text-muted">Posts hide by themselves after 3 reports from different people. Every decision needs a reason.</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div role="tablist" className="flex flex-wrap gap-1 rounded-2xl bg-surface p-1 shadow-card ring-1 ring-border">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button key={key} type="button" role="tab" aria-selected={tab === key} data-report-tab={key} onClick={() => go({ tab: key === "profiles" ? "" : key, view: "" })} className={cn("inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold transition-colors", tab === key ? "bg-primary text-primary-foreground" : "text-muted hover:bg-primary-soft hover:text-foreground")}>
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
              {counts?.[key] > 0 && <span className={cn("rounded-full px-1.5 text-xs tabular-nums", tab === key ? "bg-primary-foreground/20" : "bg-danger text-primary-foreground")}>{counts[key]}</span>}
            </button>
          ))}
        </div>
        <div className="flex gap-1 rounded-2xl bg-surface p-1 shadow-card ring-1 ring-border">
          {VIEW_LABELS[tab].map((label, index) => {
            const key = index === 0 ? "open" : "handled";
            return (
              <button key={key} type="button" data-report-view={key} onClick={() => go({ view: key === "open" ? "" : key })} className={cn("min-h-10 rounded-xl px-3 text-sm font-semibold", view === key ? "bg-sidebar text-sidebar-foreground" : "text-muted hover:text-foreground")}>
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {!result ? (
        <Skeleton className="h-64 w-full rounded-2xl" />
      ) : result.rows.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl bg-surface px-4 py-14 text-center shadow-card ring-1 ring-border">
          <ShieldCheck className="h-8 w-8 text-primary" aria-hidden="true" />
          <p className="font-semibold">{view === "open" ? "Nothing to review — all clear" : "Nothing here"}</p>
        </div>
      ) : (
        <ul className={cn("flex flex-col gap-3 transition-opacity", isFetching && "opacity-60")}>
          {tab === "profiles" &&
            result.rows.map((row) => (
              <Row key={`${row.kind}-${row.id}`} dataKey={String(row.id)} actions={profileActions(row)} onAct={(action) => open("profiles", row, action)}>
                <p className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-primary-soft px-2 py-0.5 font-semibold text-primary">{row.kindLabel}</span>
                  {row.isHidden && <span className="rounded-full bg-warning-soft px-2 py-0.5 font-semibold text-warning-foreground">{row.hiddenReason === "suspended" ? "Suspended" : row.hiddenReason === "deactivated" ? "Account off" : "Hidden by reports"}</span>}
                  {row.count > 0 && <span className="font-semibold text-danger">{row.count} {row.count === 1 ? "report" : "reports"}</span>}
                </p>
                <a href={PROFILE_PATH[row.kind]?.(row) ?? "#"} target="_blank" rel="noreferrer" className="inline-flex w-fit items-center gap-1 font-bold hover:underline">
                  {row.name}
                  <ExternalLink className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                </a>
                <Reasons reasons={row.reasons} />
                <Notes notes={row.notes} />
              </Row>
            ))}
          {tab === "posts" &&
            result.rows.map((row) => (
              <Row key={`${row.kind}-${row.id}`} dataKey={String(row.id)} actions={row.status === "Removed" || row.status === "removed" ? (row.moderation?.auto ? ["dismiss", "remove"] : ["restore"]) : ["dismiss", "remove"]} onAct={(action) => open("posts", row, action)}>
                <p className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-primary-soft px-2 py-0.5 font-semibold text-primary">{row.kindLabel}</span>
                  {row.moderation && <span className="rounded-full bg-warning-soft px-2 py-0.5 font-semibold text-warning-foreground">{row.moderation.auto ? "Hidden by reports" : "Removed"}</span>}
                  {row.count > 0 && <span className="font-semibold text-danger">{row.count} {row.count === 1 ? "report" : "reports"}</span>}
                </p>
                <a href={row.publicPath} target="_blank" rel="noreferrer" className="inline-flex w-fit items-center gap-1 font-bold hover:underline">
                  {row.title}
                  <ExternalLink className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                </a>
                {row.owner && (
                  <p className="text-xs text-muted">
                    Owner: {row.owner.name} · {row.owner.email}
                  </p>
                )}
                {row.moderation?.reason && !row.moderation.auto && <p className="text-xs text-muted">Removed because: {row.moderation.reason}</p>}
                <Reasons reasons={row.reasons} />
                <Notes notes={row.notes} />
              </Row>
            ))}
          {tab === "reviews" &&
            result.rows.map((row) => (
              <Row key={`${row.kind}-${row.id}`} dataKey={String(row.id)} actions={view === "handled" ? [] : ["hide", "keep"]} onAct={(action) => open("reviews", row, action)}>
                <p className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-primary-soft px-2 py-0.5 font-semibold text-primary">{row.kindLabel}</span>
                  <span className="font-semibold">for {row.provider?.name ?? "—"}</span>
                  {row.outcome && <span className="rounded-full bg-canvas px-2 py-0.5 font-semibold text-muted">{row.outcome === "hidden" ? "Hidden" : "Kept"}</span>}
                </p>
                <p className="flex items-center gap-1 text-warning-foreground">
                  {Array.from({ length: 5 }, (_, index) => (
                    <Star key={index} className={cn("h-4 w-4", index < row.stars ? "fill-current" : "opacity-30")} aria-hidden="true" />
                  ))}
                  <span className="ml-1 text-sm text-muted">by {row.name || "a customer"}</span>
                </p>
                {row.comment && <p className="text-sm">“{row.comment}”</p>}
                <p className="rounded-lg bg-warning-soft px-3 py-2 text-xs text-warning-foreground">Provider says: {row.flagNote || "fake review (no note)"}</p>
              </Row>
            ))}
        </ul>
      )}

      {ask && (
        <Modal title={ACTIONS[ask.action].label} onClose={() => setAsk(null)}>
          <div className="flex flex-col gap-4">
            <p className="text-sm text-muted">
              <span className="font-semibold text-foreground">{ask.title}</span> — {ACTIONS[ask.action].hint}
            </p>
            <Textarea id="reportReason" label="Reason" rows={3} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} />
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button variant="secondary" onClick={() => setAsk(null)}>
                Cancel
              </Button>
              <Button variant={ACTIONS[ask.action].variant === "danger" ? "danger" : "primary"} data-report-confirm onClick={confirm} isLoading={isLoading} disabled={reason.trim().length < 3}>
                Confirm
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default function StaffReportsPage() {
  return (
    <Suspense>
      <ReportsBoard />
    </Suspense>
  );
}
