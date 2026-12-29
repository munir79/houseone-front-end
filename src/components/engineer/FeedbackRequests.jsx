"use client";

import { useState } from "react";
import { Ban, BellRing, CheckCircle2, Clock3, Copy, Eye, FolderKanban, MessageSquareQuote, PhoneForwarded, Send, Star, TimerOff } from "lucide-react";
import { toast } from "sonner";
import FeedbackModal, { SendLink, feedbackMessage } from "@/components/engineer/FeedbackModal";
import PageNav from "@/components/provider/PageNav";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Modal from "@/components/ui/Modal";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { useCancelFeedbackRequestMutation, useGetFeedbackRequestsQuery, useGetMyEngineerProfileQuery, useRemindFeedbackRequestMutation } from "@/redux/features/engineer/engineerApi";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const dayText = (value) => {
  const date = new Date(new Date(value).getTime() + 6 * 3600000);
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`;
};
const daysUntil = (value, now) => Math.max(1, Math.ceil((new Date(value).getTime() - now) / 86400000));

const FILTERS = [
  { value: "", label: "All" },
  { value: "sent", label: "Sent" },
  { value: "opened", label: "Opened" },
  { value: "received", label: "Received" },
  { value: "expired", label: "Expired" },
];

const STATE = {
  sent: { label: "Sent", icon: Send, className: "bg-info-soft text-info-foreground ring-info/25" },
  opened: { label: "Opened", icon: Eye, className: "bg-warning-soft text-warning-foreground ring-warning/30" },
  received: { label: "Received", icon: CheckCircle2, className: "bg-success-soft text-success-foreground ring-success/25" },
  expired: { label: "Expired", icon: TimerOff, className: "bg-background text-muted ring-border" },
  cancelled: { label: "Cancelled", icon: Ban, className: "bg-background text-muted ring-border" },
};

const StateChip = ({ state }) => {
  const { label, icon: Icon, className } = STATE[state];
  return (
    <span data-request-state={state} className={cn("inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1", className)}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </span>
  );
};

// কী হয়েছে — এক লাইনে
const timelineOf = (request, now) => {
  if (request.state === "received") return `Feedback on ${dayText(request.submittedAt)}`;
  if (request.state === "cancelled") return `Cancelled · sent ${dayText(request.createdAt)}`;
  if (request.state === "expired") return `Not answered in 30 days · sent ${dayText(request.createdAt)}`;
  const parts = [`Sent ${dayText(request.createdAt)}`];
  if (request.openedAt) parts.push(`opened ${dayText(request.openedAt)}`);
  if (request.reminderCount) parts.push(`reminded ${request.reminderCount}×`);
  parts.push(`link works ${daysUntil(request.expiresAt, now)} more days`);
  return parts.join(" · ");
};

const Kpi = ({ label, value, hint }) => (
  <span className="flex min-w-0 flex-col rounded-xl border border-sidebar-foreground/15 bg-sidebar-foreground/8 px-3 py-2.5">
    <span className="truncate text-[11px] font-semibold tracking-wide text-sidebar-foreground/70 uppercase">{label}</span>
    <span className="text-2xl leading-tight font-bold text-sidebar-foreground tabular-nums">{value}</span>
    {hint && <span className="truncate text-[11px] text-sidebar-foreground/60">{hint}</span>}
  </span>
);

// একটা অনুরোধ — প্রকল্প, গ্রাহক, অবস্থা, আর কী করা যায়
const RequestRow = ({ request, now, onRemind, onCopy, onCancel, onNewNumber, onAskAgain }) => {
  const isActive = request.state === "sent" || request.state === "opened";
  const remindLeft = request.maxReminders - request.reminderCount;
  return (
    <li data-request={request.clientName} className="flex flex-col gap-3 p-4 @2xl:flex-row @2xl:items-center">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        {request.project?.cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={request.project.cover} alt="" className="h-12 w-16 shrink-0 rounded-lg object-cover" />
        ) : (
          <span className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
            <FolderKanban className="h-5 w-5" aria-hidden="true" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="truncate font-bold">{request.project?.title ?? "Deleted project"}</p>
            <StateChip state={request.state} />
          </div>
          <p className="text-sm text-muted">
            {request.clientName} · <span className="tabular-nums">{request.maskedPhone}</span>
            {request.state === "received" && request.project?.stars && (
              <span className="ml-2 inline-flex items-center gap-0.5 font-semibold text-foreground">
                <Star className="h-3.5 w-3.5 fill-warning text-warning" aria-hidden="true" />
                {request.project.stars}
              </span>
            )}
          </p>
          <p className="text-xs text-muted">{timelineOf(request, now)}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 @2xl:justify-end">
        {isActive && (
          <>
            <Button size="sm" data-request-remind disabled={!request.canRemind} title={!request.canRemind && request.remindAt ? `Available ${dayText(request.remindAt)}` : undefined} onClick={() => onRemind(request)}>
              <BellRing className="h-4 w-4" aria-hidden="true" />
              {request.canRemind ? `Remind (${remindLeft} left)` : request.remindAt ? `Remind in ${daysUntil(request.remindAt, now)}d` : "No reminders left"}
            </Button>
            <Button variant="secondary" size="sm" aria-label="Copy link" data-request-copy onClick={() => onCopy(request)}>
              <Copy className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button variant="secondary" size="sm" data-request-number onClick={() => onNewNumber(request)}>
              <PhoneForwarded className="h-4 w-4" aria-hidden="true" />
              New number
            </Button>
            <Button variant="ghost" size="sm" data-request-cancel onClick={() => onCancel(request)}>
              Cancel
            </Button>
          </>
        )}
        {(request.state === "expired" || request.state === "cancelled") && request.project && (
          <Button variant="secondary" size="sm" data-request-again onClick={() => onAskAgain(request)}>
            <MessageSquareQuote className="h-4 w-4" aria-hidden="true" />
            Ask again
          </Button>
        )}
      </div>
    </li>
  );
};

// Ratings & Reviews → Requests — কাকে কবে চাওয়া হলো, খুলেছেন কি না, এসেছে কি না; মনে করানো; যেসব প্রকল্পে চাওয়া হয়নি
const FeedbackRequests = () => {
  const [state, setState] = useState("");
  const [page, setPage] = useState(1);
  const [now] = useState(() => Date.now());
  const { data, isLoading, isFetching, error } = useGetFeedbackRequestsQuery({ ...(state ? { state } : {}), page }, { refetchOnMountOrArgChange: 30 });
  const { data: mine } = useGetMyEngineerProfileQuery();
  const [remind, { isLoading: isReminding }] = useRemindFeedbackRequestMutation();
  const [cancel, { isLoading: isCancelling }] = useCancelFeedbackRequestMutation();
  const [asking, setAsking] = useState(null);
  const [reminder, setReminder] = useState(null);
  const [cancelling, setCancelling] = useState(null);
  const board = data?.data;
  const providerName = mine?.data?.name ?? "";

  const doRemind = async (request) => {
    try {
      const { data: result } = await remind(request._id).unwrap();
      const link = `${window.location.origin}${result.path}`;
      setReminder({ link, phone: result.clientPhone, message: feedbackMessage({ clientName: result.clientName, providerName: result.providerName, projectTitle: result.projectTitle, link, isReminder: true }) });
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not remind."));
    }
  };

  const copy = (request) =>
    navigator.clipboard
      .writeText(`${window.location.origin}${request.path}`)
      .then(() => toast.success("Link copied"))
      .catch(() => toast.error("Could not copy"));

  const doCancel = async () => {
    try {
      await cancel(cancelling._id).unwrap();
      toast.success("Request cancelled — the link no longer works");
      setCancelling(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not cancel."));
    }
  };

  if (isLoading) return <Skeleton className="h-72 w-full" />;
  if (error || !board) return <p className="text-sm text-danger">{getErrorMessage(error, "Could not load requests.")}</p>;
  const { summary } = board;

  return (
    <div data-feedback-requests className="@container flex flex-col gap-4">
      <section className="relative isolate overflow-hidden rounded-2xl bg-linear-to-br from-sidebar via-sidebar to-sidebar-end p-4 shadow-card @xl:p-5">
        <div className="absolute -top-16 -right-10 -z-10 h-48 w-48 rounded-full bg-sidebar-accent/15 blur-3xl" aria-hidden="true" />
        <h2 className="text-lg font-bold text-sidebar-foreground">Feedback requests</h2>
        <p className="mt-0.5 text-sm text-sidebar-foreground/75">
          Verified client feedback raises your score. Links work for {board.rules.expiryDays} days; you can remind {board.rules.maxReminders} times, {board.rules.remindAfterDays} days apart.
        </p>
        <div data-request-kpis className="mt-4 grid grid-cols-2 gap-2 @2xl:grid-cols-4">
          <Kpi label="Sent" value={summary.sent} hint={summary.waiting ? `${summary.waiting} waiting` : null} />
          <Kpi label="Opened" value={summary.opened} />
          <Kpi label="Received" value={summary.received} />
          <Kpi label="Response rate" value={summary.rate === null ? "—" : `${summary.rate}%`} />
        </div>
      </section>

      {board.withoutFeedback.count > 0 && (
        <section data-without-feedback className="flex flex-col gap-3 rounded-2xl border border-warning/30 bg-linear-to-br from-warning-soft/60 to-surface p-4 shadow-card">
          <div>
            <h3 className="font-bold">Projects without feedback ({board.withoutFeedback.count})</h3>
            <p className="text-sm text-muted">Ask the client of each one — it takes a minute.</p>
          </div>
          <ul className="grid grid-cols-1 gap-2 @2xl:grid-cols-2 @4xl:grid-cols-3">
            {board.withoutFeedback.projects.map((project) => (
              <li key={project._id} className="flex items-center gap-3 rounded-xl border border-border bg-surface p-2.5">
                {project.cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={project.cover} alt="" className="h-10 w-14 shrink-0 rounded-md object-cover" />
                ) : (
                  <span className="h-10 w-14 shrink-0 rounded-md bg-primary-soft" />
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{project.title}</span>
                  <span className="block text-xs text-muted">{project.year}</span>
                </span>
                <Button size="sm" data-ask-project={project.title} onClick={() => setAsking({ project })}>
                  Ask
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div role="group" aria-label="Filter" className="flex flex-wrap gap-2">
        {FILTERS.map(({ value, label }) => (
          <button
            key={value || "all"}
            type="button"
            data-request-filter={value || "all"}
            aria-pressed={state === value}
            onClick={() => {
              setState(value);
              setPage(1);
            }}
            className={cn("min-h-9 rounded-full border px-3.5 text-sm font-semibold transition-colors", state === value ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface text-muted hover:text-foreground")}
          >
            {label}
          </button>
        ))}
      </div>

      {board.requests.length === 0 ? (
        <div data-requests-empty className="flex flex-col items-center gap-2 rounded-2xl border border-border bg-surface px-4 py-10 text-center shadow-card">
          <Clock3 className="h-8 w-8 text-muted" aria-hidden="true" />
          <p className="font-semibold">{state ? "Nothing here" : "No requests yet"}</p>
          <p className="max-w-sm text-sm text-muted">{state ? "Try another filter." : "Ask a client from the list above or from a project in your Portfolio."}</p>
        </div>
      ) : (
        <ul data-request-list className={cn("divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface shadow-card", isFetching && "opacity-70")}>
          {board.requests.map((request) => (
            <RequestRow
              key={request._id}
              request={request}
              now={now}
              onRemind={doRemind}
              onCopy={copy}
              onCancel={setCancelling}
              onNewNumber={(one) => setAsking({ project: one.project, initialName: one.clientName })}
              onAskAgain={(one) => setAsking({ project: one.project, initialName: one.clientName, title: "Ask again" })}
            />
          ))}
        </ul>
      )}
      <PageNav page={page} pages={board.pages} onChange={setPage} lang="en" />

      {asking && <FeedbackModal project={asking.project} providerName={providerName} initialName={asking.initialName ?? ""} title={asking.title} onClose={() => setAsking(null)} />}
      {reminder && (
        <Modal title="Send the reminder" onClose={() => setReminder(null)}>
          <div data-reminder className="flex flex-col gap-3 pb-2">
            <p className="text-sm text-muted">A short, polite message with the same link.</p>
            <SendLink link={reminder.link} phone={reminder.phone} message={reminder.message} />
          </div>
        </Modal>
      )}
      {cancelling && <ConfirmDialog title={`Cancel the request to ${cancelling.clientName}?`} message="The link stops working. You can ask again any time." confirmLabel="Cancel request" isLoading={isCancelling || isReminding} onConfirm={doCancel} onClose={() => setCancelling(null)} />}
    </div>
  );
};

export default FeedbackRequests;
