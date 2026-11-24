"use client";

import { use, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BadgeCheck, Building2, CheckCircle2, MessageCircle, MessageSquare, Phone, Star, Truck } from "lucide-react";
import { toast } from "sonner";
import { MistriAvatar } from "@/components/mistri/MistriCard";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Input from "@/components/ui/Input";
import Skeleton from "@/components/ui/Skeleton";
import { BOOKING_KINDS, BOOKING_SIZES, BOOKING_SLOTS, BOOKING_STATUS, dayText, floorText, labelOf } from "@/lib/bookingOptions";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/formatMoney";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { whatsappLink } from "@/lib/mistriOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useAskBidQuestionMutation, useCancelBookingMutation, useChooseBidMutation, useGetMyBookingQuery } from "@/redux/features/booking/bookingApi";
import { useSocketEvent } from "@/socket/useSocketEvent";
import BookingActions from "@/components/booking/BookingActions";
import MistriSuggest from "@/components/booking/MistriSuggest";

const includesOf = (bid) => [bid.includesLoad && "তোলা", bid.includesUnload && "নামানো", bid.includesPacking && "প্যাকিং"].filter(Boolean);

// একটা প্রশ্ন — বাছার আগে, প্রতি বিডে একবার
const AskQuestion = ({ code, bid }) => {
  const [text, setText] = useState("");
  const [ask, { isLoading }] = useAskBidQuestionMutation();
  if (bid.question) {
    return (
      <div className="rounded-xl bg-background px-3 py-2 text-sm">
        <p className="text-xs font-semibold text-muted">আপনার প্রশ্ন</p>
        <p className="wrap-break-word">{bid.question}</p>
        <p className="mt-1.5 text-xs font-semibold text-muted">উত্তর</p>
        <p className="wrap-break-word">{bid.answer || <span className="text-muted">এখনো উত্তর আসেনি</span>}</p>
      </div>
    );
  }
  const send = async () => {
    try {
      await ask({ code, bidId: bid._id, text }).unwrap();
      toast.success("প্রশ্ন পাঠানো হয়েছে");
    } catch (err) {
      toast.error(getErrorMessage(err, "পাঠানো যায়নি।"));
    }
  };
  return (
    <div className="flex gap-2">
      <Input id={`ask-${bid._id}`} placeholder="একটা প্রশ্ন করুন (যেমন: আলমারি খুলবেন?)" maxLength={300} value={text} onChange={(e) => setText(e.target.value)} className="flex-1" />
      <Button variant="outline" disabled={!text.trim()} isLoading={isLoading} onClick={send} aria-label="প্রশ্ন পাঠান">
        <MessageSquare className="h-4 w-4" aria-hidden="true" />
      </Button>
    </div>
  );
};

// একটা দাম — গাড়িওয়ালার পরিচয়, দাম, কী কী আছে; বাছা হলে নম্বর
const BidCard = ({ code, bid, canChoose, onChoose }) => {
  const vendor = bid.vendor;
  const isChosen = bid.status === "chosen";
  return (
    <article data-bid={vendor.name} className={cn("flex flex-col gap-3 rounded-2xl border bg-surface p-4 shadow-card", isChosen ? "border-success ring-1 ring-success" : "border-border")}>
      <div className="flex items-start gap-3">
        <MistriAvatar photo={vendor.photo} name={vendor.name} size="h-12 w-12 text-base" />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-1.5 font-bold wrap-break-word">
            {vendor.name}
            {vendor.isVerified && <BadgeCheck className="h-4 w-4 text-success" aria-label="যাচাই করা" />}
          </p>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted">
            <span className="flex items-center gap-1">
              {vendor.kind === "company" ? <Building2 className="h-3.5 w-3.5" aria-hidden="true" /> : <Truck className="h-3.5 w-3.5" aria-hidden="true" />}
              {vendor.kind === "company" ? `কোম্পানি · ${toBanglaNumber(vendor.vehicleCount)}টা গাড়ি` : "একক মালিক"}
            </span>
            <span className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5 text-warning" aria-hidden="true" />
              {vendor.ratingCount ? `${toBanglaNumber(vendor.ratingAvg.toFixed(1))} (${toBanglaNumber(vendor.ratingCount)})` : "নতুন"}
            </span>
            <span>{toBanglaNumber(vendor.jobsDone)}টা কাজ শেষ</span>
          </p>
        </div>
        <p data-bid-price className="shrink-0 text-xl font-bold">{formatMoney(bid.price)}</p>
      </div>
      <div className="flex flex-wrap gap-1.5 text-xs">
        <span className="rounded-md bg-primary-soft px-2 py-0.5 font-medium text-primary">{bid.vehicleTypeName}</span>
        {bid.labourCount > 0 && <span className="rounded-md bg-background px-2 py-0.5">{toBanglaNumber(bid.labourCount)} জন লোক</span>}
        {includesOf(bid).map((item) => (
          <span key={item} className="rounded-md bg-background px-2 py-0.5">
            ✓ {item}
          </span>
        ))}
      </div>
      {bid.note && <p className="text-sm wrap-break-word whitespace-pre-wrap">{bid.note}</p>}
      {isChosen ? (
        <div data-chosen-contact className="flex flex-col gap-2 rounded-xl bg-success-soft p-3">
          <p className="flex items-center gap-1.5 text-sm font-semibold text-success-foreground">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            বুকিং পাকা — এখন সরাসরি কথা বলুন
          </p>
          <div className="flex gap-2">
            <a href={`tel:${vendor.phone}`} className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary px-3 text-sm font-semibold text-primary-foreground">
              <Phone className="h-4 w-4" aria-hidden="true" />
              {vendor.phone}
            </a>
            <a href={whatsappLink(vendor.whatsapp, `আসসালামু আলাইকুম, Grihox এ আমার শিফটিং বুকিং (${code}) নিয়ে কথা বলছি।`)} target="_blank" rel="noreferrer" className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-border bg-surface px-3 text-sm font-semibold">
              <MessageCircle className="h-4 w-4 text-success" aria-hidden="true" />
              WhatsApp
            </a>
          </div>
          <p className="text-xs text-success-foreground/80">Grihox টাকা নেয় না — গাড়িওয়ালাকে সরাসরি দিন। অগ্রিম দিলে রসিদ বা bKash-এর প্রমাণ রাখুন।</p>
        </div>
      ) : (
        canChoose && (
          <>
            <AskQuestion code={code} bid={bid} />
            <Button data-choose={vendor.name} onClick={() => onChoose(bid)} className="w-full sm:w-fit sm:self-end">
              এঁকে বাছুন
            </Button>
          </>
        )
      )}
    </article>
  );
};

// একটা অনুরোধ — কাজের বিবরণ, আসা দাম (কম আগে), বাছা আর বাতিল; নতুন দাম এলে নিজে বদলায়
const BookingDetailPage = ({ params }) => {
  const { code } = use(params);
  const { data, isLoading, error, refetch } = useGetMyBookingQuery(code, { pollingInterval: 60000 });
  const [choose, { isLoading: isChoosing }] = useChooseBidMutation();
  const [cancel, { isLoading: isCancelling }] = useCancelBookingMutation();
  const [picked, setPicked] = useState(null);
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const request = data?.data;

  useSocketEvent("booking", (payload) => payload?.code === code && refetch());

  if (isLoading) return <Skeleton className="h-64 w-full" />;
  if (error || !request) return <p className="text-sm text-danger">অনুরোধ পাওয়া যায়নি।</p>;

  const status = BOOKING_STATUS[request.status] ?? BOOKING_STATUS.open;
  const canChoose = request.status === "open";
  const isBooked = ["booked", "done"].includes(request.status);
  const shownBids = isBooked ? request.bids.filter(({ status: bidStatus }) => bidStatus === "chosen") : request.bids.filter(({ status: bidStatus }) => bidStatus === "active");

  const handleChoose = async () => {
    try {
      await choose({ code, bidId: picked._id }).unwrap();
      toast.success("বুকিং পাকা হয়েছে");
      setPicked(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "বাছা যায়নি।"));
    }
  };

  const handleCancel = async () => {
    try {
      await cancel(code).unwrap();
      toast.success("অনুরোধ বাতিল হয়েছে");
      setIsCancelOpen(false);
    } catch (err) {
      toast.error(getErrorMessage(err, "বাতিল হয়নি।"));
    }
  };

  return (
    <>
      <Link href="/booking" className="flex w-fit items-center gap-1 text-sm font-semibold text-primary hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        আমার বুকিং
      </Link>

      <Card data-booking-detail className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-lg font-bold wrap-break-word">
            {request.from.areaName} → {request.to.areaName}
          </h1>
          <span data-booking-status={request.status} className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", status.tone)}>
            {status.label}
          </span>
        </div>
        <p className="text-sm text-muted">
          {labelOf(BOOKING_KINDS, request.kind)} · {dayText(request.day)} · {labelOf(BOOKING_SLOTS, request.slot)} · {labelOf(BOOKING_SIZES, request.size)}
        </p>
        <p className="text-xs text-muted">
          তোলা: {floorText(request.from)} · নামানো: {floorText(request.to)}
        </p>
      </Card>

      {request.status === "open" && (
        <p className="rounded-xl bg-primary-soft px-4 py-3 text-sm text-primary">
          {shownBids.length ? `${toBanglaNumber(shownBids.length)}টা দাম এসেছে — কম দাম আগে। রেটিং দেখে একজনকে বাছুন।` : "কাছের গাড়িওয়ালারা খবর পেয়েছেন — দাম এলে এখানে দেখাবে, ইমেইলেও জানাব।"}
        </p>
      )}

      <div data-bids className="flex flex-col gap-3">
        {shownBids.map((bid) => (
          <BidCard key={bid._id} code={code} bid={bid} canChoose={canChoose} onChoose={setPicked} />
        ))}
      </div>

      {isBooked && <BookingActions request={request} />}
      {isBooked && <MistriSuggest to={request.to} />}

      {request.status === "open" && (
        <Button variant="ghost" className="w-fit text-danger!" onClick={() => setIsCancelOpen(true)}>
          অনুরোধ বাতিল করুন
        </Button>
      )}

      {picked && (
        <ConfirmDialog
          title={`${picked.vendor.name}-কে বাছবেন?`}
          message={`${formatMoney(picked.price)} — বাছলে বুকিং পাকা হবে, দুজনেই একে অপরের নম্বর দেখবেন। বাকিরা জানবেন অন্যজনকে বাছা হয়েছে।`}
          confirmLabel="হ্যাঁ, বাছুন"
          isLoading={isChoosing}
          onConfirm={handleChoose}
          onClose={() => setPicked(null)}
        />
      )}
      {isCancelOpen && <ConfirmDialog title="অনুরোধ বাতিল করবেন?" message="যাঁরা দাম দিয়েছেন তাঁরা জানবেন।" confirmLabel="বাতিল করুন" isLoading={isCancelling} onConfirm={handleCancel} onClose={() => setIsCancelOpen(false)} />}
    </>
  );
};

export default BookingDetailPage;
