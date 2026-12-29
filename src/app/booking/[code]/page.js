"use client";

import { use, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BadgeCheck, Building2, CheckCircle2, Clock3, ExternalLink, MapPin, MessageCircle, MessageSquare, Phone, Scale, Star, TriangleAlert, Truck, Zap } from "lucide-react";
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
import { vehiclePath } from "@/lib/vehicleOptions";
import { useAskBidQuestionMutation, useCancelBookingMutation, useChooseBidMutation, useGetMyBookingQuery, useOpenBookingToAllMutation } from "@/redux/features/booking/bookingApi";
import { useSocketEvent } from "@/socket/useSocketEvent";
import BidCompare from "@/components/booking/BidCompare";
import BookingActions from "@/components/booking/BookingActions";
import MistriSuggest from "@/components/booking/MistriSuggest";

const includesOf = (bid) => [bid.includesLoad && "তোলা", bid.includesUnload && "নামানো", bid.includesPacking && "প্যাকিং"].filter(Boolean);

const MAX_BIDS = 10;
// বিড বন্ধের সময় — "২৯ ডিসে, রাত ১০টা"
const closeText = (closesAt) => {
  const local = new Date(new Date(closesAt).getTime() + 6 * 3600000);
  const hour = local.getUTCHours();
  const part = hour < 12 ? "সকাল" : hour < 17 ? "দুপুর" : hour < 19 ? "বিকেল" : "রাত";
  return `${dayText(local.toISOString().slice(0, 10))}, ${part} ${toBanglaNumber(hour % 12 || 12)}টা`;
};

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

// কেন ভালো মিল — দ্রুত দাম, কাগজ যাচাই, চাওয়া গাড়িই (engineer এর সাড়ার চিহ্নের মতো)
const BidTags = ({ bid }) => {
  const { tags = {}, vendor } = bid;
  if (!tags.fast && !tags.exactVehicle && !vendor.isVerified) return null;
  return (
    <p data-bid-tags className="flex flex-wrap gap-1.5">
      {tags.fast && (
        <span data-bid-tag="fast" className="inline-flex items-center gap-1 rounded-md bg-warning-soft px-2 py-0.5 text-xs font-semibold text-warning-foreground">
          <Zap className="h-3.5 w-3.5" aria-hidden="true" />
          দ্রুত দাম দিয়েছেন
        </span>
      )}
      {vendor.isVerified && (
        <span data-bid-tag="verified" className="inline-flex items-center gap-1 rounded-md bg-success-soft px-2 py-0.5 text-xs font-semibold text-success-foreground">
          <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
          কাগজ যাচাই করা
        </span>
      )}
      {tags.exactVehicle && (
        <span data-bid-tag="vehicle" className="inline-flex items-center gap-1 rounded-md bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary">
          <Truck className="h-3.5 w-3.5" aria-hidden="true" />
          চাওয়া গাড়িই দিচ্ছেন
        </span>
      )}
    </p>
  );
};

// একটা দাম — গাড়িওয়ালার পরিচয়, দাম, কেন এই দাম; বাছা হলে নম্বর
const BidCard = ({ code, bid, canChoose, onChoose }) => {
  const vendor = bid.vendor;
  const isChosen = bid.status === "chosen";
  return (
    <article data-bid={vendor.name} className={cn("flex flex-col gap-3 rounded-2xl border bg-surface p-4 shadow-card", isChosen ? "border-success ring-1 ring-success" : "border-border")}>
      <div className="flex items-start gap-3">
        <MistriAvatar photo={vendor.photo} name={vendor.name} size="h-12 w-12 text-base" />
        <div className="min-w-0 flex-1">
          <Link href={vehiclePath(vendor)} target="_blank" data-bid-profile className="flex w-fit flex-wrap items-center gap-1.5 font-bold wrap-break-word hover:text-primary hover:underline">
            {vendor.name}
            {vendor.isVerified && <BadgeCheck className="h-4 w-4 text-success" aria-label="যাচাই করা" />}
            <ExternalLink className="h-3.5 w-3.5 text-muted" aria-label="প্রোফাইল দেখুন (নতুন tab)" />
          </Link>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted">
            <span className="flex items-center gap-1">
              {vendor.kind === "company" ? <Building2 className="h-3.5 w-3.5" aria-hidden="true" /> : <Truck className="h-3.5 w-3.5" aria-hidden="true" />}
              {vendor.kind === "company" ? `কোম্পানি · ${toBanglaNumber(vendor.vehicleCount)}টা গাড়ি` : "একক মালিক"}
            </span>
            <span className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5 text-warning" aria-hidden="true" />
              {vendor.ratingCount ? `${toBanglaNumber(vendor.ratingAvg.toFixed(1))} (${toBanglaNumber(vendor.ratingCount)})` : "নতুন"}
            </span>
            <span>{toBanglaNumber(vendor.jobsDone)}টা ট্রিপ শেষ</span>
            {vendor.distanceKm !== null && vendor.distanceKm !== undefined && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                গ্যারেজ {toBanglaNumber(vendor.distanceKm)} কিমি দূরে
              </span>
            )}
          </p>
          {vendor.recentCancels >= 2 && (
            <p data-bid-warning className="mt-1 flex items-center gap-1 text-xs font-semibold text-warning-foreground">
              <TriangleAlert className="h-3.5 w-3.5 text-warning" aria-hidden="true" />
              সম্প্রতি {toBanglaNumber(vendor.recentCancels)} বার বাছা হওয়ার পরে বাতিল করেছেন বা আসেননি
            </p>
          )}
        </div>
        <p data-bid-price className="shrink-0 text-xl font-bold">{formatMoney(bid.price)}</p>
      </div>
      {!isChosen && <BidTags bid={bid} />}
      <div className="flex flex-wrap gap-1.5 text-xs">
        <span className="rounded-md bg-primary-soft px-2 py-0.5 font-medium text-primary">{bid.vehicleTypeName}</span>
        {bid.labourCount > 0 && <span className="rounded-md bg-background px-2 py-0.5">{toBanglaNumber(bid.labourCount)} জন লোক</span>}
        {includesOf(bid).map((item) => (
          <span key={item} className="rounded-md bg-background px-2 py-0.5">
            ✓ {item}
          </span>
        ))}
      </div>
      {/* কেন এই দাম — পুরনো বিডে ভাঙা হিসাব নেই */}
      {bid.fare !== null && bid.fare !== undefined && (
        <dl data-bid-breakdown className="flex flex-col gap-1 rounded-xl bg-background px-3 py-2 text-xs">
          <div className="flex justify-between gap-2">
            <dt className="text-muted">গাড়ি ভাড়া</dt>
            <dd className="font-semibold tabular-nums">{formatMoney(bid.fare)}</dd>
          </div>
          {bid.labourCount > 0 && (
            <div className="flex justify-between gap-2">
              <dt className="text-muted">
                লেবার {toBanglaNumber(bid.labourCount)} জন × {formatMoney(bid.labourRate)}
              </dt>
              <dd className="font-semibold tabular-nums">{formatMoney(bid.labourCount * bid.labourRate)}</dd>
            </div>
          )}
          {bid.includesPacking && (
            <div className="flex justify-between gap-2">
              <dt className="text-muted">প্যাকিং</dt>
              <dd className="font-semibold tabular-nums">{bid.packingPrice ? formatMoney(bid.packingPrice) : "দামের মধ্যে"}</dd>
            </div>
          )}
          {bid.otherPrice > 0 && (
            <div className="flex justify-between gap-2">
              <dt className="min-w-0 truncate text-muted">{bid.otherLabel}</dt>
              <dd className="font-semibold tabular-nums">{formatMoney(bid.otherPrice)}</dd>
            </div>
          )}
          <div className="flex justify-between gap-2 border-t border-border pt-1">
            <dt className="font-semibold">মোট</dt>
            <dd className="font-bold tabular-nums">{formatMoney(bid.price)}</dd>
          </div>
        </dl>
      )}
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

// একটা অনুরোধ — কাজের বিবরণ, আসা দাম (সবচেয়ে ভালো মিল আগে), তুলনা, বাছা আর বাতিল; নতুন দাম এলে নিজে বদলায়
const BookingDetailPage = ({ params }) => {
  const { code } = use(params);
  const { data, isLoading, error, refetch } = useGetMyBookingQuery(code, { pollingInterval: 60000 });
  const [choose, { isLoading: isChoosing }] = useChooseBidMutation();
  const [cancel, { isLoading: isCancelling }] = useCancelBookingMutation();
  const [openToAll, { isLoading: isOpening }] = useOpenBookingToAllMutation();
  const [picked, setPicked] = useState(null);
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [isComparing, setIsComparing] = useState(false);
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

  const handleOpenAll = async () => {
    try {
      await openToAll(code).unwrap();
      toast.success("সবার কাছে পাঠানো হয়েছে — কাছের গাড়িওয়ালারা খবর পাচ্ছেন");
    } catch (err) {
      toast.error(getErrorMessage(err, "হয়নি।"));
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

      {request.direct && request.status === "open" && !request.direct.noReply && shownBids.length === 0 && (
        <p data-booking-direct className="rounded-xl bg-primary-soft px-4 py-3 text-sm text-primary">
          শুধু {request.direct.name} কে পাঠানো হয়েছে — দাম দিলে এখানে দেখাবে। ৬ ঘণ্টায় দাম না এলে কাছের ৩ জন Pro দেখাব।
        </p>
      )}

      {request.direct?.noReply && (
        <Card data-booking-fallback className="flex flex-col gap-3">
          <div>
            <h2 className="text-base font-bold">{request.direct.name} ৬ ঘণ্টায় দাম দেননি</h2>
            <p className="text-sm text-muted">কাছের এই Pro গাড়িওয়ালাদের সরাসরি ফোন করতে পারেন, বা অনুরোধটা সবার কাছে পাঠান।</p>
          </div>
          {request.direct.suggestions.length > 0 && (
            <ul className="flex flex-col divide-y divide-border">
              {request.direct.suggestions.map((owner) => (
                <li key={owner.code} data-suggested-pro={owner.code} className="flex items-center gap-3 py-2.5">
                  <MistriAvatar photo={owner.photo} name={owner.name} size="h-10 w-10 text-sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{owner.name}</p>
                    <p className="text-xs text-muted">
                      {owner.ratingCount ? `★ ${toBanglaNumber(owner.ratingAvg.toFixed(1))} · ` : ""}
                      {toBanglaNumber(owner.distanceKm)} কিমি দূরে
                    </p>
                  </div>
                  <Link href={vehiclePath(owner)} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-primary px-3 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    দেখুন ও ফোন
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Button data-booking-open-all variant="secondary" onClick={handleOpenAll} disabled={isOpening}>
            <Truck className="h-4 w-4" aria-hidden="true" />
            সবার কাছে পাঠান
          </Button>
        </Card>
      )}

      {request.status === "open" && !(request.direct && shownBids.length === 0) && (
        <p className="rounded-xl bg-primary-soft px-4 py-3 text-sm text-primary">
          {shownBids.length ? `${toBanglaNumber(shownBids.length)}/${toBanglaNumber(MAX_BIDS)}টা দাম এসেছে — সবচেয়ে ভালো মিল আগে সাজানো। রেটিং, ট্রিপ আর দামের হিসাব দেখে একজনকে বাছুন।` : "কাছের গাড়িওয়ালারা খবর পেয়েছেন — দাম এলে এখানে দেখাবে, ইমেইলেও জানাব।"}
        </p>
      )}

      {request.status === "open" && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p data-bids-close className="flex items-center gap-1.5 text-sm text-muted">
            <Clock3 className="h-4 w-4" aria-hidden="true" />
            বিড বন্ধ হবে {closeText(request.bidsCloseAt)}
          </p>
          {shownBids.length > 1 && (
            <button type="button" data-bid-compare-open onClick={() => setIsComparing(true)} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-primary/15 bg-primary-soft/70 px-4 text-sm font-semibold text-primary hover:bg-primary-soft">
              <Scale className="h-4 w-4" aria-hidden="true" />
              সব বিড তুলনা করুন
            </button>
          )}
        </div>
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

      {isComparing && (
        <BidCompare
          bids={shownBids}
          canChoose={canChoose}
          onChoose={(bid) => {
            setIsComparing(false);
            setPicked(bid);
          }}
          onClose={() => setIsComparing(false)}
        />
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
