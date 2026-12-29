"use client";

import { useState } from "react";
import { Building2, Store } from "lucide-react";
import { toast } from "sonner";
import { ExtraBuyBox, ProBuyBox } from "./PlanBuyBox";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { useGetMySalesQuery } from "@/redux/features/sale/saleApi";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { useSetKeptPlacesMutation } from "@/redux/features/billing/billingApi";

export const PLACE_WORDS = {
  house: { title: "House plan", place: "house", places: "houses", Places: "Houses", units: "flats", icon: Building2 },
  market: { title: "Market plan", place: "market", places: "markets", Places: "Markets", units: "shops", icon: Store },
};
const PLAN_LABELS = { launch: "All features free", trial: "Free Trial", free: "Free", pro: "Pro" };
const PLAN_TONES = { launch: "bg-primary-soft text-primary", trial: "bg-info-soft text-info-foreground", free: "bg-warning-soft text-warning-foreground", pro: "bg-primary text-primary-foreground" };
const dateText = (value) => new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

// ব্যবহারের দাগ — সীমা না থাকলে শুধু সংখ্যা
const Usage = ({ label, used, limit }) => {
  const percent = limit ? Math.min(100, Math.round((used / limit) * 100)) : 0;
  return (
    <div data-usage={label} className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="text-muted">{label}</span>
        <span className="font-semibold tabular-nums">{limit ? `${used} / ${limit}` : `${used} · Unlimited`}</span>
      </div>
      {limit ? (
        <div className="h-2 overflow-hidden rounded-full bg-primary-soft">
          <div className={cn("h-full rounded-full", used > limit ? "bg-warning" : "bg-primary")} style={{ width: `${percent}%` }} />
        </div>
      ) : null}
    </div>
  );
};

// সীমার বেশি বাড়ি — কোনগুলো চালু থাকবে
const KeepChooser = ({ product, places, limit, words }) => {
  const [picked, setPicked] = useState(() => places.filter(({ isOutside }) => !isOutside).map(({ _id }) => _id));
  const [save, { isLoading }] = useSetKeptPlacesMutation();
  const toggle = (id) => setPicked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < limit ? [...prev, id] : prev));
  const submit = async () => {
    try {
      await save({ product, placeIds: picked }).unwrap();
      toast.success("Saved — your plan now covers these.");
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't save. Please try again."));
    }
  };
  return (
    <div data-keep-chooser={product} className="flex flex-col gap-3 rounded-xl border border-warning/40 bg-warning-soft/40 p-4">
      <div>
        <p className="text-sm font-bold">Choose which {limit === 1 ? words.place : words.places} stay{limit === 1 ? "s" : ""} active</p>
        <p className="text-xs text-muted">
          Your plan covers {limit} {limit === 1 ? words.place : words.places}. The rest stay visible but marked &quot;Outside your plan&quot;.
        </p>
      </div>
      <ul className="flex flex-col gap-1.5">
        {places.map(({ _id, name, units }) => {
          const isOn = picked.includes(_id);
          return (
            <li key={_id}>
              <label className={cn("flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border bg-surface px-3", isOn ? "border-primary" : "border-border")}>
                <input type="checkbox" className="h-5 w-5 accent-primary" checked={isOn} disabled={!isOn && picked.length >= limit} onChange={() => toggle(_id)} data-keep-place={name} />
                <span className="min-w-0 flex-1 truncate text-sm font-semibold">{name}</span>
                <span className="shrink-0 text-xs text-muted">
                  {units} {words.units}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      <Button data-keep-save variant="secondary" disabled={isLoading || picked.length === 0} onClick={submit}>
        {isLoading ? "Saving…" : `Keep these ${picked.length}`}
      </Button>
    </div>
  );
};

// একটা package — বাড়ি বা মার্কেট; package, মেয়াদ, ব্যবহার, কেনা, বাছাই
const PlanCard = ({ view, pro }) => {
  const words = PLACE_WORDS[view.product];
  const Icon = words.icon;
  const { plan, live } = view;
  const used = view.usage?.places ?? 0;
  // বিক্রির পোস্ট — Free+Trial মিলে জীবনে ২টা, Pro তে মাসে ৪০টা
  const { data: sales } = useGetMySalesQuery(undefined, { skip: !live });
  const sellQuota = live ? sales?.data?.quota?.[view.product] : null;
  const showChooser = live && plan !== "trial" && view.places?.length > (view.limits?.places ?? Infinity);

  let status = "Every feature is free until payments go live.";
  if (live && plan === "trial") status = view.trialStarted ? `${view.daysLeft} days left · ends ${dateText(view.endsAt)}` : `Your ${view.trialDays}-day trial starts when you add your first ${words.place}.`;
  if (live && plan === "pro") status = `Active until ${dateText(view.endsAt)} · ${view.daysLeft} days left`;
  // Free — Pro শেষ হয়েছে, নাকি Trial, নাকি কখনো ছিল না
  if (live && plan === "free") {
    if (view.paidUntil) status = `Your Pro plan ended on ${dateText(view.paidUntil)}. Renew to use everything again.`;
    else if (view.hadTrial) status = "Your trial has ended. Get Pro to use everything again.";
    else status = `Get Pro for more ${words.places} and unlimited ${words.units}.`;
  }

  return (
    <section data-plan-card={view.product} data-plan={plan} className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-5 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-bold">{words.title}</h2>
            <p data-plan-status className="text-sm text-muted">
              {status}
            </p>
          </div>
        </div>
        <span data-plan-badge className={cn("rounded-full px-3 py-1 text-xs font-bold", PLAN_TONES[plan])}>
          {PLAN_LABELS[plan]}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Usage label={words.Places} used={used} limit={view.limits?.places} />
        <Usage label={`${words.units[0].toUpperCase()}${words.units.slice(1)} in biggest ${words.place}`} used={view.usage?.maxUnitsInPlace ?? 0} limit={view.limits?.units} />
        {sellQuota?.limit ? <Usage label={sellQuota.period === "month" ? "Sell posts this month" : "Sell posts (lifetime)"} used={sellQuota.used} limit={sellQuota.limit} /> : null}
      </div>
      {view.extras?.length > 0 && (
        <ul data-extras className="flex flex-col gap-1 text-sm text-muted">
          {view.extras.map(({ count, until }, index) => (
            <li key={index}>
              +{count} extra {count > 1 ? words.places : words.place} · until {dateText(until)}
              {plan !== "pro" && " · paused until you renew Pro"}
            </li>
          ))}
        </ul>
      )}

      {showChooser && <KeepChooser key={view.places.map(({ _id, isOutside }) => `${_id}${isOutside}`).join()} product={view.product} places={view.places} limit={view.limits.places} words={words} />}

      {pro && (
        <div className={cn("grid grid-cols-1 gap-4", plan === "pro" && "lg:grid-cols-2")}>
          <ProBuyBox product={view.product} pro={pro} words={words} current={used} isRenew={plan === "pro"} isLive={live} />
          {plan === "pro" && <ExtraBuyBox product={view.product} pro={pro} words={words} isLive={live} />}
        </div>
      )}
    </section>
  );
};

export default PlanCard;
