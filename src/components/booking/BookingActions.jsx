"use client";

import { useState } from "react";
import { CalendarClock, Star, Undo2 } from "lucide-react";
import { toast } from "sonner";
import CancelReasonModal from "@/components/booking/CancelReasonModal";
import { REVIEW_TAGS } from "@/components/provider/ReviewParts";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Modal from "@/components/ui/Modal";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import { BOOKING_SLOTS, CUSTOMER_CANCEL_REASONS, HOUR_MS, bookingDays, dayText, inNoShowWindow, jobStartOf, labelOf } from "@/lib/bookingOptions";
import { cn } from "@/lib/cn";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useAskDateChangeMutation, useCancelBookedMutation, useChangeMindMutation, useRateBookingMutation, useReportVendorNoShowMutation } from "@/redux/features/booking/bookingApi";

const run = async (work, success, fallback) => {
  try {
    await work();
    toast.success(success);
    return true;
  } catch (err) {
    toast.error(getErrorMessage(err, fallback));
    return false;
  }
};

// কাজের পরে — তারা, ট্যাগ, মন্তব্য; সেবাদাতার পাতায় যাচাই করা রেটিং হিসেবে (গাড়ি আর মিস্ত্রি দুটোতেই)
export const RatingCard = ({ name, isLoading, onSubmit }) => {
  const [stars, setStars] = useState(0);
  const [tags, setTags] = useState([]);
  const [comment, setComment] = useState("");
  const toggle = (tag) => setTags((prev) => (prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]));

  return (
    <Card data-booking-rate className="flex flex-col gap-3 border-2 border-primary/30">
      <h2 className="text-base font-bold wrap-break-word">{name}-এর কাজ কেমন হয়েছে?</h2>
      <div className="flex gap-1" role="radiogroup" aria-label="কত তারা">
        {[1, 2, 3, 4, 5].map((value) => (
          <button key={value} type="button" role="radio" aria-checked={stars === value} aria-label={`${toBanglaNumber(value)} তারা`} data-booking-star={value} onClick={() => setStars(value)} className="flex h-11 w-11 items-center justify-center rounded-xl hover:bg-background">
            <Star className={cn("h-8 w-8", value <= stars ? "fill-warning text-warning" : "text-border")} aria-hidden="true" />
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {REVIEW_TAGS.map((tag) => (
          <button key={tag} type="button" aria-pressed={tags.includes(tag)} onClick={() => toggle(tag)} className={cn("min-h-10 rounded-full border px-3 text-sm font-medium", tags.includes(tag) ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface")}>
            {tag}
          </button>
        ))}
      </div>
      <Textarea id="bookingRateComment" label="কিছু বলতে চাইলে (ঐচ্ছিক)" rows={2} maxLength={500} value={comment} onChange={(e) => setComment(e.target.value)} />
      <Button isLoading={isLoading} className="w-full sm:w-fit" onClick={() => (stars ? onSubmit({ stars, tags, comment }) : toast.error("কত তারা — বাছুন"))}>
        রেটিং দিন
      </Button>
    </Card>
  );
};

const RateBooking = ({ code, vendorName }) => {
  const [rate, { isLoading }] = useRateBookingMutation();
  return <RatingCard name={vendorName} isLoading={isLoading} onSubmit={(body) => run(() => rate({ code, ...body }).unwrap(), "ধন্যবাদ! রেটিং দেওয়া হয়েছে", "দেওয়া যায়নি।")} />;
};

// তারিখ বদলের অনুরোধ — গাড়িওয়ালা মানলে নতুন তারিখে, না পারলে অনুরোধ আবার খোলা
const DateChangeModal = ({ code, onClose }) => {
  const [day, setDay] = useState("");
  const [slot, setSlot] = useState("morning");
  const [ask, { isLoading }] = useAskDateChangeMutation();
  return (
    <Modal title="তারিখ বদলান" onClose={onClose}>
      <div data-date-change-form className="flex flex-col gap-3">
        <p className="text-sm text-muted">গাড়িওয়ালা নতুন তারিখ মানলে বুকিং সেই দিনে চলবে। না পারলে কোনো দাগ ছাড়া অনুরোধ নতুন তারিখে আবার খোলা হবে, নতুন দাম আসবে।</p>
        <Select id="changeDay" label="নতুন তারিখ" placeholder="বাছুন" options={bookingDays().map((value) => ({ value, label: dayText(value) }))} value={day} onChange={(e) => setDay(e.target.value)} />
        <Select id="changeSlot" label="সময়" options={BOOKING_SLOTS} value={slot} onChange={(e) => setSlot(e.target.value)} />
        <Button isLoading={isLoading} className="w-full" onClick={async () => (day ? (await run(() => ask({ code, day, slot }).unwrap(), "অনুরোধ পাঠানো হয়েছে — গাড়িওয়ালার উত্তরের অপেক্ষা", "পাঠানো যায়নি।")) && onClose() : toast.error("নতুন তারিখ বাছুন"))}>
          অনুরোধ পাঠান
        </Button>
      </div>
    </Modal>
  );
};

// পাকা বুকিংয়ে গ্রাহকের কাজ — সময় দেখে ঠিক বোতামগুলোই দেখায়
const BookingActions = ({ request }) => {
  const [open, setOpen] = useState(null);
  const [changeMind, { isLoading: isChanging }] = useChangeMindMutation();
  const [cancelBooked, { isLoading: isCancelling }] = useCancelBookedMutation();
  const [reportNoShow, { isLoading: isReporting }] = useReportVendorNoShowMutation();
  // পাতা খোলার মুহূর্ত — কোন বোতাম দেখাবে তা এখান থেকে; অনুরোধ বদলালে পাতা নতুন করে আসে
  const [now] = useState(() => Date.now());
  const chosen = request.bids.find(({ status }) => status === "chosen");
  const jobStart = jobStartOf(request);
  const isBooked = request.status === "booked";
  const canChangeMind = isBooked && request.bookedAt && now - new Date(request.bookedAt).getTime() <= 2 * HOUR_MS;
  const beforeJob = now < jobStart;
  const canRate = ["booked", "done"].includes(request.status) && !beforeJob && !request.ratedAt && !request.vendorNoShowAt && chosen;
  const canReportNoShow = ["booked", "done"].includes(request.status) && inNoShowWindow(request.day, now) && !request.vendorNoShowAt && !request.ratedAt;
  const lastMinute = jobStart - now < 24 * HOUR_MS;
  const cancelWarning = canChangeMind ? null : lastMinute ? "শেষ মুহূর্তের বাতিল — আপনার হিসাবে ভারী দাগ পড়বে। ৩০ দিনে ৩টা হলে ৭ দিন নতুন অনুরোধ দেওয়া যাবে না।" : "বাতিল করলে আপনার হিসাবে হালকা দাগ পড়বে।";

  return (
    <div data-booking-actions className="flex flex-col gap-3">
      {request.dateChange && (
        <p data-date-change-pending className="flex items-center gap-2 rounded-xl bg-warning-soft px-3 py-2.5 text-sm text-warning-foreground">
          <CalendarClock className="h-4 w-4 shrink-0" aria-hidden="true" />
          নতুন তারিখ ({dayText(request.dateChange.day)}, {labelOf(BOOKING_SLOTS, request.dateChange.slot)}) — গাড়িওয়ালার উত্তরের অপেক্ষায়
        </p>
      )}
      {request.vendorNoShowAt && <p className="rounded-xl bg-danger-soft px-3 py-2.5 text-sm text-danger-foreground">আপনি জানিয়েছেন গাড়ি আসেনি — Grihox এটা দেখবে।</p>}
      {canRate && <RateBooking code={request.code} vendorName={chosen.vendor.name} />}
      {request.ratedAt && <p className="rounded-xl bg-success-soft px-3 py-2.5 text-sm text-success-foreground">ধন্যবাদ — আপনার রেটিং দেওয়া হয়েছে।</p>}

      <div className="flex flex-wrap gap-2">
        {canChangeMind && (
          <Button variant="outline" data-change-mind onClick={() => setOpen("mind")}>
            <Undo2 className="h-4 w-4" aria-hidden="true" />
            মত বদলান
          </Button>
        )}
        {isBooked && beforeJob && !request.dateChange && (
          <Button variant="outline" data-ask-date onClick={() => setOpen("date")}>
            <CalendarClock className="h-4 w-4" aria-hidden="true" />
            তারিখ বদলান
          </Button>
        )}
        {canReportNoShow && (
          <Button variant="outline" data-report-no-show onClick={() => setOpen("noshow")}>
            গাড়ি আসেনি
          </Button>
        )}
        {isBooked && beforeJob && (
          <Button variant="ghost" className="text-danger!" data-cancel-booked onClick={() => setOpen("cancel")}>
            বুকিং বাতিল
          </Button>
        )}
      </div>

      {open === "mind" && (
        <ConfirmDialog title="মত বদলাবেন?" message="বাছার ২ ঘণ্টার মধ্যে — কোনো দাগ ছাড়া। অনুরোধ আবার খোলা হবে, সব দাম আবার দেখতে পাবেন।" confirmLabel="হ্যাঁ, মত বদলান" isLoading={isChanging} onConfirm={async () => (await run(() => changeMind(request.code).unwrap(), "অনুরোধ আবার খোলা হয়েছে", "হয়নি।")) && setOpen(null)} onClose={() => setOpen(null)} />
      )}
      {open === "date" && <DateChangeModal code={request.code} onClose={() => setOpen(null)} />}
      {open === "noshow" && (
        <ConfirmDialog title="গাড়ি আসেনি?" message="এটা গাড়িওয়ালার হিসাবে সবচেয়ে ভারী দাগ। শুধু সত্যি না এলে চাপুন।" confirmLabel="হ্যাঁ, আসেনি" isLoading={isReporting} onConfirm={async () => (await run(() => reportNoShow(request.code).unwrap(), "জানানো হয়েছে", "হয়নি।")) && setOpen(null)} onClose={() => setOpen(null)} />
      )}
      {open === "cancel" && (
        <CancelReasonModal title="বুকিং বাতিল করবেন?" reasons={CUSTOMER_CANCEL_REASONS} warning={cancelWarning} isLoading={isCancelling} onClose={() => setOpen(null)} onSubmit={async (body) => (await run(() => cancelBooked({ code: request.code, ...body }).unwrap(), "বুকিং বাতিল হয়েছে", "বাতিল হয়নি।")) && setOpen(null)} />
      )}
    </div>
  );
};

export default BookingActions;
