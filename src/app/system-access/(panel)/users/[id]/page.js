"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, BadgeCheck, CalendarClock, ExternalLink, Flag, Gift, Mail, Phone, Power, Star, UserRound } from "lucide-react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import Skeleton from "@/components/ui/Skeleton";
import Textarea from "@/components/ui/Textarea";
import { GiftModal } from "@/components/system/billing/PlansPanel";
import { cn } from "@/lib/cn";
import { engineerPath } from "@/lib/engineerOptions";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { mistriPath } from "@/lib/mistriOptions";
import { PAYMENT_TONES, PLAN_NAMES, PRODUCT_LABELS, dateText, money } from "@/lib/staffBilling";
import { CATEGORY_LABELS, STATUS_TONES } from "@/lib/staffTickets";
import { ACCOUNT_LABELS, LISTING_STATUS_LABELS, SALE_STATUS_LABELS } from "@/lib/staffUsers";
import { vehiclePath } from "@/lib/vehicleOptions";
import { useGetStaffMeQuery, useGetStaffUserQuery, useSetUserActiveMutation } from "@/redux/api/staffApi";

const PROFILE_PATH = { mistri: mistriPath, vehicle: vehiclePath, engineer: engineerPath };
const HIDDEN_LABELS = { reported: "Hidden by reports", suspended: "Suspended", deactivated: "Hidden — account off" };

const Fact = ({ icon: Icon, label, children }) => (
  <li className="flex min-w-0 items-start gap-2.5 text-sm">
    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
    <span className="min-w-0">
      <span className="block text-xs text-muted">{label}</span>
      <span className="block font-medium wrap-anywhere">{children}</span>
    </span>
  </li>
);

const Panel = ({ title, children, action, dataKey }) => (
  <section data-user-panel={dataKey} className="flex min-w-0 flex-col gap-4 rounded-2xl bg-surface p-5 shadow-card ring-1 ring-border">
    <div className="flex items-center justify-between gap-3">
      <h2 className="text-base font-bold">{title}</h2>
      {action}
    </div>
    {children}
  </section>
);

const Counts = ({ title, counts, labels }) => {
  const entries = Object.entries(counts);
  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-xs text-muted">{title}</p>
      {entries.length === 0 ? (
        <p className="text-sm text-muted">None</p>
      ) : (
        <p className="flex flex-wrap gap-1.5">
          {entries.map(([status, count]) => (
            <span key={status} className="rounded-full bg-canvas px-2.5 py-0.5 text-xs font-semibold">
              {labels[status] ?? status} · {count}
            </span>
          ))}
        </p>
      )}
    </div>
  );
};

const Empty = ({ children }) => <p className="rounded-xl bg-canvas px-4 py-4 text-center text-sm text-muted">{children}</p>;

// একজন user — account, package, বাড়ি/পোস্ট বা প্রোফাইল, ticket, payment; super বন্ধ/চালু করতে পারেন
export default function StaffUserPage() {
  const { id } = useParams();
  const { data, isLoading, error } = useGetStaffUserQuery(id);
  const isSuper = useGetStaffMeQuery().data?.data?.staffRole === "super";
  const [setActive, { isLoading: isSaving }] = useSetUserActiveMutation();
  const [isAsking, setIsAsking] = useState(false);
  const [reason, setReason] = useState("");
  const [gifting, setGifting] = useState(null);
  const user = data?.data;

  if (isLoading) return <Skeleton className="h-96 w-full rounded-2xl" />;
  if (error || !user) return <p className="rounded-2xl bg-surface p-6 text-sm text-danger shadow-card">{getErrorMessage(error, "User not found")}</p>;
  const action = user.isActive ? "deactivate" : "activate";

  const confirm = async () => {
    try {
      const result = (await setActive({ id, action, reason }).unwrap()).data;
      toast.success(action === "deactivate" ? `Deactivated${result.postsHidden ? ` — ${result.postsHidden} posts hidden` : ""}` : `Active again${result.postsBack ? ` — ${result.postsBack} posts back` : ""}`);
      setIsAsking(false);
      setReason("");
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't do that. Please try again."));
    }
  };

  return (
    <div data-staff-user={user.id} className="flex flex-col gap-5">
      <Link href="/system-access/users" className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        All users
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-primary-soft px-2 py-0.5 font-semibold text-primary">{ACCOUNT_LABELS[user.accountType] ?? user.accountType}</span>
            <span data-user-state className={cn("rounded-full px-2 py-0.5 font-semibold", user.isActive ? "bg-success-soft text-success-foreground" : "bg-danger-soft text-danger-foreground")}>
              {user.isActive ? "Active" : "Deactivated"}
            </span>
            {!user.isEmailVerified && <span className="rounded-full bg-warning-soft px-2 py-0.5 font-semibold text-warning-foreground">Email not verified</span>}
          </p>
          <h1 className="mt-1 truncate text-2xl font-bold tracking-tight">{user.name}</h1>
        </div>
        {isSuper && (
          <Button variant={user.isActive ? "danger" : "primary"} data-user-action={action} onClick={() => setIsAsking(true)}>
            <Power className="h-4 w-4" aria-hidden="true" />
            {user.isActive ? "Deactivate" : "Activate"}
          </Button>
        )}
      </div>

      {!user.isActive && (
        <p data-user-deactivated className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger-foreground">
          Deactivated {dateText(user.deactivatedAt)}: {user.deactivatedReason || "no reason saved"}. They can&apos;t sign in, and their profile and live posts are hidden.
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Account" dataKey="account">
          <ul className="grid gap-3 sm:grid-cols-2">
            <Fact icon={Mail} label="Email">
              {user.email}
            </Fact>
            <Fact icon={Phone} label="Phone">
              {user.phone || "—"}
            </Fact>
            <Fact icon={CalendarClock} label="Joined">
              {dateText(user.createdAt)}
            </Fact>
            <Fact icon={UserRound} label="Account type">
              {ACCOUNT_LABELS[user.accountType] ?? user.accountType}
            </Fact>
          </ul>
        </Panel>

        <Panel title="Packages" dataKey="plans">
          {isSuper && user.plans.length > 0 && !user.billingLive && <p className="text-xs text-muted">Payments are off, so everyone has every feature. Gift time works once payments are on.</p>}
          {user.plans.length === 0 ? (
            <Empty>No paid products for this account type.</Empty>
          ) : (
            <ul className="flex flex-col gap-2">
              {user.plans.map((plan) => (
                <li key={plan.product} className="flex items-center justify-between gap-3 rounded-xl bg-canvas px-3 py-2.5 text-sm">
                  <span className="font-medium">{PRODUCT_LABELS[plan.product]}</span>
                  <span className="flex items-center gap-3">
                    <span className="text-right">
                      <span className="font-semibold">{PLAN_NAMES[plan.plan] ?? plan.plan}</span>
                      {plan.endsAt && <span className="block text-xs text-muted">until {dateText(plan.endsAt)}</span>}
                    </span>
                    {/* উপহার — শুধু super, payment চালু আর account চালু থাকলে */}
                    {isSuper && user.billingLive && user.isActive && plan.giftPlans?.length > 0 && (
                      <button type="button" data-user-gift={plan.product} onClick={() => setGifting(plan)} className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg bg-primary-soft px-2.5 text-xs font-semibold whitespace-nowrap text-primary hover:bg-border">
                        <Gift className="h-3.5 w-3.5" aria-hidden="true" />
                        Gift time
                      </button>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        {user.places && (
          <Panel title="Places and posts" dataKey="places">
            <p className="text-sm">
              <span className="text-2xl font-bold tabular-nums">{user.places.properties}</span> <span className="text-muted">houses and markets</span>
            </p>
            <Counts title="To-Let" counts={user.places.listings} labels={LISTING_STATUS_LABELS} />
            <Counts title="Buy & Sell" counts={user.places.sales} labels={SALE_STATUS_LABELS} />
          </Panel>
        )}

        {user.requests && (
          <Panel title="Requests posted" dataKey="requests">
            <ul className="grid grid-cols-3 gap-2">
              {[
                ["Mistri jobs", user.requests.jobs],
                ["Trips", user.requests.trips],
                ["Build projects", user.requests.builds],
              ].map(([label, value]) => (
                <li key={label} className="flex flex-col gap-1 rounded-xl bg-canvas p-3">
                  <span className="text-xl font-bold tabular-nums">{value}</span>
                  <span className="text-xs text-muted">{label}</span>
                </li>
              ))}
            </ul>
          </Panel>
        )}

        {["mistri", "vehicle", "engineer"].includes(user.accountType) && (
          <Panel
            title="Profile"
            dataKey="provider"
            action={
              user.provider && (
                <a href={PROFILE_PATH[user.accountType](user.provider)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                  Public page
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )
            }
          >
            {!user.provider ? (
              <Empty>No profile yet.</Empty>
            ) : (
              <>
                <p className="flex flex-wrap items-center gap-2">
                  <span className="font-bold">{user.provider.name}</span>
                  {user.provider.isVerified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-xs font-semibold text-success-foreground">
                      <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      Verified
                    </span>
                  )}
                  {user.provider.isHidden && <span className="rounded-full bg-warning-soft px-2 py-0.5 text-xs font-semibold text-warning-foreground">{HIDDEN_LABELS[user.provider.hiddenReason] ?? "Hidden"}</span>}
                </p>
                <ul className="grid gap-3 sm:grid-cols-2">
                  <Fact icon={Star} label="Rating">
                    {user.provider.ratingCount ? `${user.provider.ratingAvg} from ${user.provider.ratingCount}` : "No ratings yet"}
                  </Fact>
                  <Fact icon={Flag} label="Open reports">
                    {user.provider.openReports ? (
                      <Link href="/system-access/reports" className="text-primary hover:underline">
                        {user.provider.openReports} — review
                      </Link>
                    ) : (
                      "None"
                    )}
                  </Fact>
                </ul>
              </>
            )}
          </Panel>
        )}

        <Panel title="Support tickets" dataKey="tickets">
          {user.tickets.length === 0 ? (
            <Empty>No tickets.</Empty>
          ) : (
            <ul className="flex flex-col gap-2">
              {user.tickets.map((ticket) => (
                <li key={ticket.code}>
                  <Link href={`/system-access/tickets/${ticket.code}`} className="flex items-center justify-between gap-2 rounded-xl bg-canvas px-3 py-2.5 text-sm hover:bg-primary-soft">
                    <span className="min-w-0 truncate">
                      <span className="font-mono font-bold text-primary">{ticket.code}</span> <span className="text-muted">· {CATEGORY_LABELS[ticket.category]}</span>
                    </span>
                    <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold", STATUS_TONES[ticket.status])}>{ticket.status === "open" ? "waiting" : ticket.status}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Payments" dataKey="payments">
          {user.payments.length === 0 ? (
            <Empty>No payments.</Empty>
          ) : (
            <ul className="flex flex-col gap-2">
              {user.payments.map((payment) => (
                <li key={payment.invoice}>
                  <Link href={`/system-access/billing?tab=payments&q=${payment.invoice}`} className="flex items-center justify-between gap-2 rounded-xl bg-canvas px-3 py-2.5 text-sm hover:bg-primary-soft">
                    <span className="min-w-0 truncate">
                      <span className="font-mono font-bold text-primary">{payment.invoice}</span> <span className="text-muted">· {PRODUCT_LABELS[payment.product]}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2">
                      <span className="font-semibold tabular-nums">{money(payment.amount)}</span>
                      <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", PAYMENT_TONES[payment.status])}>{payment.status}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      {isAsking && (
        <Modal title={user.isActive ? "Deactivate account" : "Activate account"} onClose={() => setIsAsking(false)}>
          <div className="flex flex-col gap-4">
            <p className="text-sm text-muted">
              {user.isActive ? "They are signed out at once and can't sign in. Their profile and live posts are hidden. They get an email with your reason." : "They can sign in again. Their profile and the posts hidden at deactivation come back."}
            </p>
            <Textarea id="userReason" label="Reason" rows={3} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} />
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button variant="secondary" onClick={() => setIsAsking(false)}>
                Cancel
              </Button>
              <Button variant={user.isActive ? "danger" : "primary"} data-user-confirm disabled={reason.trim().length < 3} isLoading={isSaving} onClick={confirm}>
                {user.isActive ? "Deactivate" : "Activate"}
              </Button>
            </div>
          </div>
        </Modal>
      )}
      {gifting && <GiftModal user={user} product={gifting} onClose={() => setGifting(null)} />}
    </div>
  );
}
