"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Crown, ExternalLink, Image as ImageIcon, Languages, Lock, Mail, Phone, RotateCcw, Send, UserRound } from "lucide-react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import Skeleton from "@/components/ui/Skeleton";
import Textarea from "@/components/ui/Textarea";
import { cn } from "@/lib/cn";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { ACCOUNT_LABELS, CATEGORY_LABELS, PLAN_LABELS, STATUS_TONES, waitingText } from "@/lib/staffTickets";
import { useCloseStaffTicketMutation, useGetStaffTicketQuery, useReopenStaffTicketMutation, useReplyStaffTicketMutation } from "@/redux/api/staffApi";

const timeText = (value) => new Date(value).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const PRODUCT_LABELS = { house: "House", market: "Market", mistri: "Mistri", vehicle: "Vehicle", engineer: "Engineer" };

const Fact = ({ icon: Icon, label, children }) => (
  <li className="flex items-start gap-2.5 text-sm">
    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
    <span className="min-w-0">
      <span className="block text-xs text-muted">{label}</span>
      <span className="block font-medium break-words">{children}</span>
    </span>
  </li>
);

// একটা ticket — বাঁয়ে কথোপকথন আর উত্তর, ডানে user এর তথ্য, package, ছবি
export default function StaffTicketPage() {
  const { code } = useParams();
  const { data, isLoading, error } = useGetStaffTicketQuery(code);
  const [reply, { isLoading: isSending }] = useReplyStaffTicketMutation();
  const [closeTicket, { isLoading: isClosing }] = useCloseStaffTicketMutation();
  const [reopen, { isLoading: isReopening }] = useReopenStaffTicketMutation();
  const [text, setText] = useState("");
  const ticket = data?.data;

  const send = async (close) => {
    try {
      await reply({ code, text, close }).unwrap();
      setText("");
      toast.success(close ? "Reply sent and ticket closed" : "Reply sent — the user gets a notification and an email");
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't send. Please try again."));
    }
  };
  const run = async (work, done) => {
    try {
      await work(code).unwrap();
      toast.success(done);
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't do that. Please try again."));
    }
  };

  if (isLoading) return <Skeleton className="h-96 w-full rounded-2xl" />;
  if (error || !ticket) return <p className="rounded-2xl bg-surface p-6 text-sm text-danger shadow-card">{getErrorMessage(error, "Ticket not found")}</p>;
  const waiting = waitingText(ticket.waitingSince);

  return (
    <div data-staff-ticket={ticket.code} className="flex flex-col gap-5">
      <Link href="/system-access/tickets" className="inline-flex min-h-10 w-fit items-center gap-1 text-sm font-semibold text-muted hover:text-foreground">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        All tickets
      </Link>

      <div className="flex flex-wrap items-center gap-2">
        <h1 className="font-mono text-2xl font-bold tracking-tight">{ticket.code}</h1>
        <span data-ticket-status className={cn("rounded-full px-2.5 py-1 text-xs font-bold", STATUS_TONES[ticket.status])}>{ticket.status === "open" ? "waiting" : ticket.status}</span>
        <span className="rounded-full bg-surface px-2.5 py-1 text-xs font-semibold text-muted ring-1 ring-border">{CATEGORY_LABELS[ticket.category]}</span>
        {ticket.isPriority && (
          <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-accent-foreground">
            <Crown className="h-3.5 w-3.5" aria-hidden="true" />
            Priority
          </span>
        )}
        {waiting && <span className={cn("rounded-full px-2.5 py-1 text-xs font-bold", waiting.late ? "bg-danger-soft text-danger-foreground" : "bg-warning-soft text-warning-foreground")}>{waiting.text}</span>}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_20rem]">
        <div className="flex min-w-0 flex-col gap-4">
          <ol data-ticket-thread className="flex flex-col gap-3 rounded-2xl bg-surface p-4 shadow-card ring-1 ring-border sm:p-5">
            {ticket.messages.map((message, index) => {
              const isTeam = message.from === "support";
              return (
                <li key={index} className={cn("flex flex-col gap-1", isTeam ? "items-end" : "items-start")}>
                  <div className={cn("max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line break-words", isTeam ? "rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md bg-canvas")}>{message.text}</div>
                  <span className="px-1 text-xs text-muted">
                    {isTeam ? `${message.byName || "Grihox team"} · ` : `${ticket.user?.name ?? "User"} · `}
                    {timeText(message.at)}
                  </span>
                </li>
              );
            })}
          </ol>

          <section className="flex flex-col gap-3 rounded-2xl bg-surface p-4 shadow-card ring-1 ring-border sm:p-5">
            {ticket.readsBangla && (
              <p data-reads-bangla className="inline-flex w-fit items-center gap-1.5 rounded-full bg-info-soft px-3 py-1 text-xs font-semibold text-info-foreground">
                <Languages className="h-3.5 w-3.5" aria-hidden="true" />
                This user reads Bangla — reply in Bangla if you can
              </p>
            )}
            <Textarea id="ticketReply" label="Your reply" rows={4} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} placeholder={ticket.readsBangla ? "উত্তর লিখুন…" : "Write your reply…"} />
            <div className="flex flex-wrap items-center gap-2">
              <Button data-ticket-reply onClick={() => send(false)} isLoading={isSending} disabled={text.trim().length < 2}>
                {!isSending && <Send className="h-4 w-4" aria-hidden="true" />}
                Reply
              </Button>
              <Button variant="secondary" data-ticket-reply-close onClick={() => send(true)} disabled={isSending || text.trim().length < 2}>
                <Lock className="h-4 w-4" aria-hidden="true" />
                Reply & close
              </Button>
              <span className="flex-1" />
              {ticket.status === "closed" ? (
                <Button variant="ghost" data-ticket-reopen onClick={() => run(reopen, "Ticket reopened")} isLoading={isReopening}>
                  {!isReopening && <RotateCcw className="h-4 w-4" aria-hidden="true" />}
                  Reopen
                </Button>
              ) : (
                <Button variant="ghost" data-ticket-close onClick={() => run(closeTicket, "Ticket closed")} isLoading={isClosing}>
                  {!isClosing && <Lock className="h-4 w-4" aria-hidden="true" />}
                  Close without reply
                </Button>
              )}
            </div>
            <p className="text-xs text-muted">The user gets your reply in their dashboard and by email.</p>
          </section>
        </div>

        <aside className="flex min-w-0 flex-col gap-4">
          <section className="flex flex-col gap-3 rounded-2xl bg-linear-to-br from-sidebar to-sidebar-end p-5 text-sidebar-foreground shadow-card">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sidebar-accent/15 text-sidebar-accent">
              <UserRound className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p data-ticket-user className="text-lg font-bold break-words">{ticket.user?.name ?? "Deleted user"}</p>
              <p className="text-sm text-sidebar-foreground/75">
                {ACCOUNT_LABELS[ticket.user?.accountType] ?? ticket.accountType}
                {ticket.user && !ticket.user.isActive && " · deactivated"}
              </p>
            </div>
          </section>
          <section className="rounded-2xl bg-surface p-5 shadow-card ring-1 ring-border">
            <ul className="flex flex-col gap-3">
              {ticket.user && (
                <>
                  <Fact icon={Mail} label="Email">
                    <a href={`mailto:${ticket.user.email}`} className="hover:underline">
                      {ticket.user.email}
                    </a>
                  </Fact>
                  <Fact icon={Phone} label="Phone">
                    <a href={`tel:${ticket.user.phone}`} className="hover:underline">
                      {ticket.user.phone}
                    </a>
                  </Fact>
                  <Fact icon={UserRound} label="Joined">
                    {new Date(ticket.user.joinedAt).toLocaleDateString("en-GB")}
                  </Fact>
                </>
              )}
              {ticket.plans.map(({ product, plan, until }) => (
                <Fact key={product} icon={Crown} label={`${PRODUCT_LABELS[product] ?? product} plan`}>
                  {PLAN_LABELS[plan] ?? plan}
                  {until && plan !== "free" ? ` · until ${new Date(until).toLocaleDateString("en-GB")}` : ""}
                </Fact>
              ))}
              {ticket.page && (
                <Fact icon={ExternalLink} label="Sent from page">
                  {ticket.page}
                </Fact>
              )}
              {ticket.trxID && (
                <Fact icon={Crown} label="bKash TrxID">
                  <span className="font-mono">{ticket.trxID}</span>
                </Fact>
              )}
            </ul>
          </section>
          {ticket.screenshotUrl && (
            <section className="flex flex-col gap-2 rounded-2xl bg-surface p-5 shadow-card ring-1 ring-border">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <ImageIcon className="h-4 w-4 text-primary" aria-hidden="true" />
                Screenshot
              </p>
              <a href={ticket.screenshotUrl} target="_blank" rel="noreferrer" data-ticket-screenshot>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={ticket.screenshotUrl} alt="Screenshot from the user" className="w-full rounded-xl ring-1 ring-border" />
              </a>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
