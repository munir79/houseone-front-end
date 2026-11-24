"use client";

import { useState } from "react";
import { CalendarClock, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import CancelReasonModal from "@/components/booking/CancelReasonModal";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { BOOKING_SLOTS, HOUR_MS, VENDOR_CANCEL_REASONS, dayText, inNoShowWindow, jobStartOf, labelOf } from "@/lib/bookingOptions";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { useAnswerDateChangeMutation, useMarkJobDoneMutation, useReportCustomerNoShowMutation, useVendorCancelBookingMutation } from "@/redux/features/vehicle/vehicleApi";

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

// পাকা কাজে গাড়িওয়ালার কাজ — তারিখ বদলের উত্তর, বাতিল, কাজ শেষ, গ্রাহক পাওয়া যায়নি
const VendorBookingActions = ({ request }) => {
  const [open, setOpen] = useState(null);
  const [answer, { isLoading: isAnswering }] = useAnswerDateChangeMutation();
  const [cancel, { isLoading: isCancelling }] = useVendorCancelBookingMutation();
  const [done, { isLoading: isDone }] = useMarkJobDoneMutation();
  const [noShow, { isLoading: isReporting }] = useReportCustomerNoShowMutation();
  // পাতা খোলার মুহূর্ত — কোন বোতাম দেখাবে তা এখান থেকে; অনুরোধ বদলালে পাতা নতুন করে আসে
  const [now] = useState(() => Date.now());
  const jobStart = jobStartOf(request);
  const isBooked = request.status === "booked" && !request.doneAt;
  const afterStart = now >= jobStart;
  const sinceChosen = request.bookedAt ? now - new Date(request.bookedAt).getTime() : Infinity;
  const warning = sinceChosen <= 2 * HOUR_MS ? "বাছা হওয়ার ২ ঘণ্টার মধ্যে — হালকা দাগ পড়বে।" : jobStart - now > 24 * HOUR_MS ? "মাঝারি দাগ পড়বে, আর প্রোফাইলে বাতিলের সংখ্যা বাড়বে।" : "শেষ মুহূর্তের বাতিল — ভারী দাগ পড়বে। ৩০ দিনে ৩টা হলে ৭ দিন নতুন বিড দেওয়া যাবে না।";

  return (
    <div data-vendor-booking-actions className="flex flex-col gap-3">
      {request.dateChange && (
        <div data-date-change-ask className="flex flex-col gap-2 rounded-xl border border-warning/40 bg-warning-soft p-3 text-sm text-warning-foreground">
          <p className="flex items-center gap-2 font-semibold">
            <CalendarClock className="h-4 w-4 shrink-0" aria-hidden="true" />
            গ্রাহক তারিখ বদলাতে চান: {dayText(request.dateChange.day)}, {labelOf(BOOKING_SLOTS, request.dateChange.slot)}
          </p>
          <p>না পারলে কোনো দাগ পড়বে না — অনুরোধ নতুন তারিখে অন্যদের কাছে যাবে।</p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" data-accept-date isLoading={isAnswering} onClick={() => run(() => answer({ code: request.code, accept: true }).unwrap(), "নতুন তারিখ মেনে নিয়েছেন", "হয়নি।")}>
              মেনে নিন
            </Button>
            <Button size="sm" variant="outline" disabled={isAnswering} onClick={() => run(() => answer({ code: request.code, accept: false }).unwrap(), "জানানো হয়েছে", "হয়নি।")}>
              পারব না
            </Button>
          </div>
        </div>
      )}
      {request.customerNoShowAt && <p className="rounded-xl bg-danger-soft px-3 py-2.5 text-sm text-danger-foreground">আপনি জানিয়েছেন গ্রাহক পাওয়া যায়নি।</p>}
      {request.doneAt && (
        <p className="flex items-center gap-1.5 rounded-xl bg-success-soft px-3 py-2.5 text-sm text-success-foreground">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          কাজ শেষ — আপনার শেষ করা কাজের সংখ্যায় যোগ হয়েছে
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {isBooked && afterStart && !request.customerNoShowAt && (
          <Button data-job-done isLoading={isDone} onClick={() => run(() => done(request.code).unwrap(), "কাজ শেষ হিসেবে রাখা হয়েছে", "হয়নি।")}>
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            কাজ শেষ
          </Button>
        )}
        {["booked", "done"].includes(request.status) && inNoShowWindow(request.day, now) && !request.customerNoShowAt && !request.doneAt && (
          <Button variant="outline" data-customer-no-show onClick={() => setOpen("noshow")}>
            গ্রাহক পাওয়া যায়নি
          </Button>
        )}
        {isBooked && !afterStart && (
          <Button variant="ghost" className="text-danger!" data-vendor-cancel onClick={() => setOpen("cancel")}>
            কাজ বাতিল
          </Button>
        )}
      </div>
      {open === "noshow" && (
        <ConfirmDialog title="গ্রাহক পাওয়া যায়নি?" message="গিয়ে গ্রাহককে পাননি বা ফোন ধরেননি — গ্রাহকের হিসাবে ভারী দাগ পড়বে।" confirmLabel="হ্যাঁ, পাওয়া যায়নি" isLoading={isReporting} onConfirm={async () => (await run(() => noShow(request.code).unwrap(), "জানানো হয়েছে", "হয়নি।")) && setOpen(null)} onClose={() => setOpen(null)} />
      )}
      {open === "cancel" && (
        <CancelReasonModal title="কাজ বাতিল করবেন?" reasons={VENDOR_CANCEL_REASONS} warning={warning} isLoading={isCancelling} onClose={() => setOpen(null)} onSubmit={async (body) => (await run(() => cancel({ code: request.code, ...body }).unwrap(), "বাতিল হয়েছে — গ্রাহককে জানানো হয়েছে", "বাতিল হয়নি।")) && setOpen(null)} />
      )}
    </div>
  );
};

export default VendorBookingActions;
