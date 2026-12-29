"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, CalendarCheck, CalendarClock, CheckCircle2, ChevronRight, MapPin, MessageCircle, Phone, Send, Truck } from "lucide-react";
import { toast } from "sonner";
import DriverLinkButton from "@/components/vehicle/DriverLinkButton";
import Skeleton from "@/components/ui/Skeleton";
import { BOOKING_KINDS, BOOKING_SIZES, BOOKING_SLOTS, dayText, floorText, jobStartOf, labelOf } from "@/lib/bookingOptions";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/formatMoney";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { whatsappLink } from "@/lib/mistriOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { typeName } from "@/lib/vehicleOptions";
import { useAssignBookingVehicleMutation, useGetMyVehicleBidsQuery, useGetMyVehicleProfileQuery, useMarkJobDoneMutation } from "@/redux/features/vehicle/vehicleApi";

const DAY_MS = 24 * 60 * 60 * 1000;
const DONE_DAYS = 90;
const SLOT_ORDER = { morning: 0, noon: 1, afternoon: 2 };
const TABS = [
  { value: "upcoming", label: "সামনের কাজ" },
  { value: "done", label: "শেষ হয়েছে" },
];
const bdDayOf = (offset = 0) => new Date(Date.now() + 6 * 3600000 + offset * DAY_MS).toISOString().slice(0, 10);
const WEEKDAYS = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র", "শনি"];
const slotText = (slot) => {
  const item = BOOKING_SLOTS.find(({ value }) => value === slot);
  return item ? `${item.label} (${item.hint})` : slot;
};
const vehicleLabel = (vehicle) => `${typeName(vehicle.type)}${vehicle.regNo ? ` · ${vehicle.regNo}` : ""}${vehicle.driverName ? ` · ${vehicle.driverName}` : ""}`;

// চালকের জন্য কাজের পুরো খবর — WhatsApp এ
const driverJobMessage = (vehicle, bid) => {
  const { request } = bid;
  const place = (side) => `${side.address || side.areaName}, ${side.district} (${floorText(side)})`;
  return [
    `${vehicle.driverName ? `${vehicle.driverName} ভাই, ` : ""}নতুন কাজ:`,
    `📅 ${dayText(request.day)} · ${slotText(request.slot)}`,
    `🚚 ${labelOf(BOOKING_KINDS, request.kind)} · ${labelOf(BOOKING_SIZES, request.size)}`,
    `⬆ তোলা: ${place(request.from)}`,
    `⬇ নামানো: ${place(request.to)}`,
    bid.labourCount > 0 ? `👷 লেবার: ${toBanglaNumber(bid.labourCount)} জন` : "",
    `📞 গ্রাহক: ${request.contactName} — ${request.contactPhone}`,
  ]
    .filter(Boolean)
    .join("\n");
};

const Kpi = ({ label, value, hint, isAlert }) => (
  <span className="flex min-w-0 flex-col gap-1 rounded-2xl border border-sidebar-foreground/15 bg-sidebar-foreground/8 px-3 py-2.5">
    <span className="text-xs font-semibold text-sidebar-foreground/75">{label}</span>
    <span className="flex items-center gap-1.5 text-2xl leading-none font-bold text-sidebar-foreground tabular-nums">
      {toBanglaNumber(value)}
      {isAlert && value > 0 && <span className="h-2 w-2 rounded-full bg-warning" aria-hidden="true" />}
    </span>
    <span className="truncate text-[11px] text-sidebar-foreground/65">{hint}</span>
  </span>
);

// একটা পাকা কাজ — সময়, কোথা থেকে কোথায়, গ্রাহক, দাম; কোম্পানি গাড়ি বসায় আর চালককে পাঠায়
const BookingCard = ({ bid, profile, takenBy, now }) => {
  const { request } = bid;
  const [assign, { isLoading: isAssigning }] = useAssignBookingVehicleMutation();
  const [markDone, { isLoading: isMarking }] = useMarkJobDoneMutation();
  const isCompany = profile.kind === "company";
  const isBooked = request.status === "booked";
  const vehicle = bid.assignedVehicle ? profile.vehicles.find(({ _id }) => _id === bid.assignedVehicle) : null;
  const needsVehicle = isCompany && isBooked && !vehicle && request.day >= bdDayOf(0);
  const canFinish = isBooked && now >= jobStartOf(request) && !request.customerNoShowAt;
  const hasBreakdown = bid.fare !== null && bid.fare !== undefined;

  const handleAssign = async (vehicleId) => {
    try {
      await assign({ code: request.code, vehicleId }).unwrap();
      toast.success("গাড়ি বসানো হয়েছে");
    } catch (err) {
      toast.error(getErrorMessage(err, "হয়নি।"));
    }
  };
  const handleDone = async () => {
    try {
      await markDone(request.code).unwrap();
      toast.success("কাজ শেষ হিসেবে রাখা হয়েছে");
    } catch (err) {
      toast.error(getErrorMessage(err, "হয়নি।"));
    }
  };

  // অন্য কাজে একই সময়ে বসানো গাড়ি — বাছা যায় না
  const options = profile.vehicles
    .filter(({ status, isOverLimit }) => status === "active" && !isOverLimit)
    .map((item) => {
      const busy = takenBy.get(`${request.day}|${request.slot}|${item._id}`);
      return { item, busy: busy && busy !== request.code };
    });

  return (
    <article data-booking={request.code} className={cn("relative flex flex-col gap-3 overflow-hidden rounded-2xl border bg-surface p-4 shadow-card", needsVehicle ? "border-warning/60" : "border-border")}>
      {needsVehicle && <span className="absolute inset-y-0 left-0 w-1 bg-warning" aria-hidden="true" />}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-primary-soft px-2.5 py-1 text-sm font-semibold whitespace-nowrap text-primary">
            <CalendarClock className="h-4 w-4" aria-hidden="true" />
            {slotText(request.slot)}
          </span>
          <span className="font-bold">{labelOf(BOOKING_KINDS, request.kind)}</span>
          <span className="text-sm text-muted">{labelOf(BOOKING_SIZES, request.size)}</span>
        </div>
        <span className="text-lg font-bold tabular-nums">{formatMoney(bid.price)}</span>
      </div>

      {request.dateChange && isBooked && (
        <Link href={`/vehicle/requests/${request.code}`} data-booking-date-ask className="flex items-center gap-2 rounded-xl bg-warning-soft px-3 py-2 text-sm font-semibold text-warning-foreground hover:underline">
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          গ্রাহক তারিখ বদলাতে চান ({dayText(request.dateChange.day)}, {labelOf(BOOKING_SLOTS, request.dateChange.slot)}) — উত্তর দিন
        </Link>
      )}

      <div className="grid gap-2 text-sm @xl:grid-cols-2">
        {[
          ["তোলা", request.from],
          ["নামানো", request.to],
        ].map(([label, side]) => (
          <p key={label} className="flex items-start gap-1.5 rounded-xl bg-background/70 px-3 py-2">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block text-xs font-semibold text-muted">{label}</span>
              <span className="block wrap-break-word">{side.address || `${side.areaName}, ${side.district}`}</span>
              <span className="block text-xs text-muted">
                {side.areaName}, {side.district} · {floorText(side)}
              </span>
            </span>
          </p>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        {bid.labourCount > 0 && <span className="rounded-md bg-background px-2 py-0.5">লেবার {toBanglaNumber(bid.labourCount)} জন</span>}
        {bid.includesPacking && <span className="rounded-md bg-background px-2 py-0.5">প্যাকিং</span>}
        {hasBreakdown && (
          <span className="text-muted">
            ভাড়া {formatMoney(bid.fare)}
            {bid.labourCount > 0 ? ` + লেবার ${formatMoney(bid.labourCount * bid.labourRate)}` : ""}
            {bid.packingPrice ? ` + প্যাকিং ${formatMoney(bid.packingPrice)}` : ""}
            {bid.otherPrice ? ` + ${bid.otherLabel} ${formatMoney(bid.otherPrice)}` : ""}
          </span>
        )}
      </div>

      {/* গ্রাহক — ফোন আর WhatsApp */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="min-w-0 text-sm font-semibold">{request.contactName}</span>
        <a href={`tel:${request.contactPhone}`} data-booking-call className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground hover:bg-primary-hover">
          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
          {request.contactPhone}
        </a>
        <a href={whatsappLink(request.contactPhone, `আসসালামু আলাইকুম, Grihox এ আপনার শিফটিংয়ের বুকিং — ${dayText(request.day)}, ${labelOf(BOOKING_SLOTS, request.slot)}`)} target="_blank" rel="noreferrer" aria-label="গ্রাহককে WhatsApp" className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-border bg-surface px-2.5 text-xs font-semibold text-success hover:bg-background">
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          WhatsApp
        </a>
      </div>

      {/* কোম্পানি — কোন গাড়ি যাবে, চালককে পাঠানো */}
      {isCompany && isBooked && (
        <div data-booking-assign className={cn("flex flex-col gap-2 rounded-xl border px-3 py-2.5", needsVehicle ? "border-warning/40 bg-warning-soft/40" : "border-border bg-background/50")}>
          <label htmlFor={`assign-${bid._id}`} className="flex items-center gap-1.5 text-xs font-semibold">
            <Truck className="h-3.5 w-3.5" aria-hidden="true" />
            {needsVehicle ? "গাড়ি বসানো হয়নি — কোন গাড়ি যাবে?" : "কোন গাড়ি যাবে"}
          </label>
          <select id={`assign-${bid._id}`} disabled={isAssigning} value={bid.assignedVehicle ?? ""} onChange={(e) => e.target.value && handleAssign(e.target.value)} className="min-h-10 w-full rounded-md border border-input bg-surface px-3 text-sm">
            <option value="">বাছুন</option>
            {options.map(({ item, busy }) => (
              <option key={item._id} value={item._id} disabled={Boolean(busy)}>
                {vehicleLabel(item)}
                {busy ? " — ওই সময়ে আরেক কাজে" : ""}
              </option>
            ))}
          </select>
          {vehicle && (
            <div className="flex flex-wrap items-center gap-2">
              {vehicle.driverPhone && (
                <a href={whatsappLink(vehicle.driverPhone, driverJobMessage(vehicle, bid))} target="_blank" rel="noreferrer" data-driver-whatsapp className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-primary/15 bg-primary-soft/70 px-3 text-xs font-semibold text-primary hover:bg-primary-soft">
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  চালককে WhatsApp এ পাঠান
                </a>
              )}
              {vehicle.driverPhone && <DriverLinkButton vehicleId={vehicle._id} />}
              {!vehicle.driverPhone && <span className="text-xs text-muted">চালকের নম্বর দিলে WhatsApp এ কাজ পাঠাতে পারবেন (প্রোফাইল → গাড়ি)</span>}
            </div>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
        <span className="text-xs text-muted">{isCompany && bid.placedBy ? `দাম দিয়েছেন: ${bid.placedBy}` : request.status === "done" ? "কাজ শেষ" : request.status === "cancelled" ? "গ্রাহক বাতিল করেছেন" : ""}</span>
        <div className="flex flex-wrap items-center gap-2">
          {canFinish && (
            <button type="button" data-booking-done={request.code} disabled={isMarking} onClick={handleDone} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-success px-3 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              কাজ শেষ
            </button>
          )}
          <Link href={`/vehicle/requests/${request.code}`} data-booking-open={request.code} className="inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-primary hover:underline">
            বিস্তারিত
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
};

// পাকা কাজ — দিন ধরে সাজানো (আজ, কাল, তারপর তারিখ); ৭ দিনের সারি, কোম্পানি গাড়ি আর চালক বসায়
const VehicleBookingsPage = () => {
  const { data, isLoading } = useGetMyVehicleBidsQuery("chosen", { refetchOnMountOrArgChange: 30 });
  const { data: mine } = useGetMyVehicleProfileQuery();
  const [tab, setTab] = useState("upcoming");
  const [now] = useState(() => Date.now());
  const profile = mine?.data;
  const rows = data?.data ?? [];
  const today = bdDayOf(0);
  const week = Array.from({ length: 7 }, (_, index) => bdDayOf(index));

  const upcoming = rows.filter(({ request }) => request.status === "booked").sort((a, b) => a.request.day.localeCompare(b.request.day) || SLOT_ORDER[a.request.slot] - SLOT_ORDER[b.request.slot]);
  const done = rows
    .filter(({ request }) => ["done", "cancelled"].includes(request.status) && now - new Date(request.doneAt ?? request.day).getTime() <= DONE_DAYS * DAY_MS)
    .sort((a, b) => b.request.day.localeCompare(a.request.day));
  const shown = tab === "upcoming" ? upcoming : done;
  const groups = [];
  for (const bid of shown) {
    const last = groups[groups.length - 1];
    if (last?.day === bid.request.day) last.bids.push(bid);
    else groups.push({ day: bid.request.day, bids: [bid] });
  }
  const countOn = (day) => upcoming.filter(({ request }) => request.day === day).length;
  const isCompany = profile?.kind === "company";
  // আজ আর সামনের — আগের দিনের কাজে আর গাড়ি বসানোর মানে নেই
  const unassigned = isCompany ? upcoming.filter(({ assignedVehicle, request }) => !assignedVehicle && request.day >= today).length : 0;
  // কোন গাড়ি কোন সময়ে কোন কাজে
  const takenBy = new Map(upcoming.filter(({ assignedVehicle }) => assignedVehicle).map((bid) => [`${bid.request.day}|${bid.request.slot}|${bid.assignedVehicle}`, bid.request.code]));
  const dayTitle = (day) => (day === today ? "আজ" : day === bdDayOf(1) ? "কাল" : day < today ? "আগের" : "");
  const jumpTo = (day) => document.getElementById(`day-${day}`)?.scrollIntoView({ behavior: "smooth", block: "start" });

  // সংখ্যা ভুল (০) না দেখাতে — তথ্য আসা পর্যন্ত পুরো পাতা skeleton
  if (isLoading || !profile) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-44 w-full rounded-2xl" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div data-bookings className="@container flex flex-col gap-4">
      {/* উপরে গাঢ় সবুজ অংশ — শিরোনাম আর ৪টা সংখ্যা */}
      <section className="relative isolate overflow-hidden rounded-2xl bg-linear-to-br from-sidebar via-sidebar to-sidebar-end p-4 shadow-card @xl:p-5">
        <div className="absolute -top-16 -right-10 -z-10 h-48 w-48 rounded-full bg-sidebar-accent/15 blur-3xl" aria-hidden="true" />
        <h1 className="text-xl font-bold text-sidebar-foreground @xl:text-2xl">বুকিং</h1>
        <p className="mt-0.5 max-w-2xl text-sm text-sidebar-foreground/75">পাকা কাজ — গ্রাহককে ফোন করে সময় আর মাল নিশ্চিত করে নিন। টাকা গ্রাহক সরাসরি আপনাকে দেবেন।</p>
        <div data-bookings-kpis className={cn("mt-4 grid grid-cols-2 gap-2 @2xl:gap-3", isCompany ? "@2xl:grid-cols-4" : "@2xl:grid-cols-3")}>
          <Kpi label="আজ" value={countOn(today)} hint={dayText(today)} />
          <Kpi label="কাল" value={countOn(bdDayOf(1))} hint={dayText(bdDayOf(1))} />
          <Kpi label="সামনের ৭ দিন" value={upcoming.filter(({ request }) => request.day <= week[6]).length} hint={`মোট সামনে ${toBanglaNumber(upcoming.length)}টা`} />
          {isCompany && <Kpi label="গাড়ি বসানো বাকি" value={unassigned} hint={unassigned ? "নিচে কমলা দাগ দেওয়া" : "সব কাজে গাড়ি আছে"} isAlert />}
        </div>
      </section>

      {/* ৭ দিনের সারি — চাপলে সেই দিনে */}
      <div data-bookings-week className="grid grid-cols-7 gap-1.5">
        {week.map((day) => {
          const count = countOn(day);
          const weekday = new Date(`${day}T12:00:00Z`).getUTCDay();
          return (
            <button
              key={day}
              type="button"
              data-week-day={day}
              disabled={!count}
              onClick={() => {
                setTab("upcoming");
                setTimeout(() => jumpTo(day), 0);
              }}
              className={cn("flex min-w-0 flex-col items-center gap-0.5 rounded-xl border px-1 py-2 text-center transition-colors", count ? "border-primary/30 bg-primary-soft/60 hover:bg-primary-soft" : "border-border bg-surface text-muted", day === today && "ring-2 ring-primary/40")}
            >
              <span className="text-[11px] font-semibold">{day === today ? "আজ" : WEEKDAYS[weekday]}</span>
              <span className="text-xs text-muted">{toBanglaNumber(Number(day.slice(8)))}</span>
              <span className={cn("text-sm font-bold tabular-nums", count ? "text-primary" : "")}>{count ? toBanglaNumber(count) : "–"}</span>
            </button>
          );
        })}
      </div>

      <div role="tablist" aria-label="বুকিং" className="flex w-full gap-1 rounded-lg bg-surface p-1 shadow-input @md:w-fit">
        {TABS.map(({ value, label }) => (
          <button key={value} type="button" role="tab" aria-selected={tab === value} data-bookings-tab={value} onClick={() => setTab(value)} className={cn("flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-md px-4 text-sm font-semibold whitespace-nowrap transition-colors", tab === value ? "bg-primary text-primary-foreground" : "text-muted hover:text-primary")}>
            {label}
            <span className={cn("rounded px-1 text-xs tabular-nums", tab === value ? "bg-white/20" : "bg-background")}>{toBanglaNumber((value === "upcoming" ? upcoming : done).length)}</span>
          </button>
        ))}
      </div>

      {isLoading || !profile ? (
        <Skeleton className="h-64 w-full" />
      ) : groups.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-border bg-surface/70 px-4 py-12 text-center">
          <CalendarCheck className="h-8 w-8 text-muted" aria-hidden="true" />
          <p className="font-semibold">{tab === "upcoming" ? "সামনে কোনো পাকা কাজ নেই" : "শেষ ৯০ দিনে শেষ হওয়া কাজ নেই"}</p>
          {tab === "upcoming" && (
            <Link href="/vehicle/requests" className="text-sm font-semibold text-primary hover:underline">
              নতুন অনুরোধে দাম দিন →
            </Link>
          )}
        </div>
      ) : (
        <div data-my-bookings className="flex flex-col gap-5">
          {groups.map((group) => (
            <section key={group.day} id={`day-${group.day}`} data-booking-day={group.day} className="flex scroll-mt-20 flex-col gap-2.5">
              <h2 className="flex items-center gap-2 text-sm font-bold">
                {tab === "upcoming" && dayTitle(group.day) && <span className="rounded-md bg-primary px-2 py-0.5 text-xs text-primary-foreground">{dayTitle(group.day)}</span>}
                {dayText(group.day)}
                <span className="font-normal text-muted">· {toBanglaNumber(group.bids.length)}টা কাজ</span>
              </h2>
              {group.bids.map((bid) => (
                <BookingCard key={bid._id} bid={bid} profile={profile} takenBy={takenBy} now={now} />
              ))}
            </section>
          ))}
        </div>
      )}
    </div>
  );
};

export default VehicleBookingsPage;
