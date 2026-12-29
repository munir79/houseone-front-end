"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { Panel } from "@/components/provider/FormParts";
import RequestSummary from "@/components/vehicle/RequestSummary";
import VendorBookingActions from "@/components/vehicle/VendorBookingActions";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Skeleton from "@/components/ui/Skeleton";
import Textarea from "@/components/ui/Textarea";
import { formatMoney } from "@/lib/formatMoney";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { toBanglaNumber, toEnglishNumber } from "@/lib/toBanglaNumber";
import { typeName } from "@/lib/vehicleOptions";
import { useAnswerBidQuestionMutation, useGetVehiclePlanQuery, useGetVehicleRequestQuery, usePlaceBidMutation, useWithdrawBidMutation } from "@/redux/features/vehicle/vehicleApi";

const MAX_BIDS = 10;
const amountOf = (value) => Number(toEnglishNumber(String(value ?? "")).replace(/[^\d]/g, "")) || 0;
const digits = (value) => toEnglishNumber(value).replace(/[^\d]/g, "");

// আগের দাম থাকলে সেটা দিয়ে শুরু; পুরনো বিডে (ভাঙা হিসাব নেই) মোটটাই গাড়ি ভাড়া
const formOf = (request) => {
  const bid = request.myBid?.status === "active" ? request.myBid : null;
  const needsLabour = request.labourLoad || request.labourUnload;
  const oldBid = bid && (bid.fare === null || bid.fare === undefined);
  return {
    vehicleType: bid?.vehicleType ?? (request.vehicleTypes.includes(request.vehicleType) ? request.vehicleType : request.vehicleTypes[0] ?? ""),
    fare: bid ? String(oldBid ? bid.price : bid.fare) : "",
    labourCount: bid && !oldBid ? String(bid.labourCount || "") : needsLabour ? "2" : "",
    labourRate: bid?.labourRate ? String(bid.labourRate) : "",
    packingPrice: bid?.packingPrice ? String(bid.packingPrice) : "",
    otherPrice: bid?.otherPrice ? String(bid.otherPrice) : "",
    otherLabel: bid?.otherLabel ?? "",
    note: bid?.note ?? "",
    showLabour: needsLabour || Boolean(bid && !oldBid && bid.labourCount),
    showPacking: request.packing || Boolean(bid?.includesPacking),
    showOther: Boolean(bid?.otherPrice),
  };
};

// "+ লেবার যোগ করুন" — ঐচ্ছিক ঘর খোলার ছোট link
const AddLink = ({ label, onClick, name }) => (
  <button type="button" data-bid-add={name} onClick={onClick} className="inline-flex min-h-9 items-center gap-1 rounded-md border border-dashed border-primary/40 px-3 text-sm font-semibold text-primary hover:bg-primary-soft">
    <Plus className="h-4 w-4" aria-hidden="true" />
    {label}
  </button>
);

const Row = ({ title, hint, onRemove, children, name }) => (
  <div data-bid-row={name} className="flex flex-col gap-2 rounded-xl border border-border bg-background/60 p-3">
    <div className="flex items-start justify-between gap-2">
      <div className="min-w-0">
        <p className="text-sm font-semibold">{title}</p>
        {hint && <p className="text-xs text-muted">{hint}</p>}
      </div>
      {onRemove && (
        <button type="button" aria-label={`${title} সরান`} onClick={onRemove} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted hover:bg-danger-soft hover:text-danger">
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
    {children}
  </div>
);

// দাম দেওয়া — "কেন এই দাম": গাড়ি ভাড়া + লেবার + প্যাকিং + অন্য খরচ, মোট নিজে যোগ হয়; বাছার আগে পর্যন্ত বদলানো বা তুলে নেওয়া যায়
const BidForm = ({ request }) => {
  const [values, setValues] = useState(() => formOf(request));
  const [placeBid, { isLoading }] = usePlaceBidMutation();
  const [withdraw, { isLoading: isWithdrawing }] = useWithdrawBidMutation();
  const hasActive = request.myBid?.status === "active";
  // Free এ মাসে ৩টা নতুন বিড — আগের বিড বদলানো বা তুলে নিয়ে আবার দেওয়া গোনা হয় না
  const { data: planData, refetch: refetchPlan } = useGetVehiclePlanQuery();
  const bids = planData?.data?.bids;
  const isNewBid = !request.myBid;
  const bidsLeft = bids?.limit === null || bids?.limit === undefined ? null : Math.max(0, bids.limit - bids.used);
  const needsLabour = request.labourLoad || request.labourUnload;
  const set = (patch) => setValues((prev) => ({ ...prev, ...patch }));

  const labourTotal = values.showLabour ? amountOf(values.labourCount) * amountOf(values.labourRate) : 0;
  const packing = values.showPacking ? amountOf(values.packingPrice) : 0;
  const other = values.showOther ? amountOf(values.otherPrice) : 0;
  const total = amountOf(values.fare) + labourTotal + packing + other;
  const labourWhat = needsLabour ? [request.labourLoad && "তোলা", request.labourUnload && "নামানো"].filter(Boolean).join(" আর ") : "তোলা আর নামানো";

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      await placeBid({
        code: request.code,
        vehicleType: values.vehicleType,
        fare: amountOf(values.fare),
        labourCount: values.showLabour ? amountOf(values.labourCount) : 0,
        labourRate: values.showLabour ? amountOf(values.labourRate) : 0,
        packingPrice: packing,
        includesPacking: values.showPacking,
        otherPrice: other,
        otherLabel: values.showOther ? values.otherLabel : "",
        note: values.note,
      }).unwrap();
      toast.success(hasActive ? "দাম বদলানো হয়েছে" : "দাম পাঠানো হয়েছে — গ্রাহক বাছলে জানাব");
      if (isNewBid) refetchPlan();
    } catch (err) {
      toast.error(getErrorMessage(err, "পাঠানো যায়নি।"));
    }
  };

  const handleWithdraw = async () => {
    try {
      await withdraw(request.code).unwrap();
      toast.success("দাম তুলে নেওয়া হয়েছে");
    } catch (err) {
      toast.error(getErrorMessage(err, "হয়নি।"));
    }
  };

  if (isNewBid && bidsLeft === 0) {
    return (
      <div data-bid-limit className="flex flex-col items-start gap-2 rounded-xl border border-warning/40 bg-warning-soft/60 p-4">
        <p className="text-sm font-bold">এই মাসের {toBanglaNumber(bids.limit)}টা বিড শেষ</p>
        <p className="text-sm text-muted">Pro নিলে যত খুশি বিড দিতে পারবেন, নতুন অনুরোধের খবরও সাথে সাথে পাবেন। আগামী মাসের ১ তারিখে আবার {toBanglaNumber(bids.limit)}টা পাবেন।</p>
        <Link href="/vehicle/plan" className="text-sm font-semibold text-primary hover:underline">
          package দেখুন
        </Link>
      </div>
    );
  }

  return (
    <form data-bid-form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
      {isNewBid && bidsLeft !== null && (
        <p data-bids-left className="rounded-lg bg-primary-soft px-3 py-2 text-xs font-semibold text-primary">
          Free package — এই মাসে আর {toBanglaNumber(bidsLeft)}টা বিড দিতে পারবেন
        </p>
      )}
      <div className="grid gap-3 @lg:grid-cols-2">
        <Select id="bidVehicle" label="কোন গাড়ি যাবে" options={request.vehicleTypes.map((key) => ({ value: key, label: typeName(key) }))} value={values.vehicleType} onChange={(e) => set({ vehicleType: e.target.value })} />
        <Input id="bidFare" inputMode="numeric" label="গাড়ি ভাড়া (৳)" placeholder="যেমন: 3500" value={values.fare} onChange={(e) => set({ fare: digits(e.target.value) })} />
      </div>

      {values.showLabour ? (
        <Row name="labour" title="লেবার" hint={needsLabour ? `গ্রাহক চেয়েছেন: মাল ${labourWhat}` : `মাল ${labourWhat}`} onRemove={needsLabour ? undefined : () => set({ showLabour: false })}>
          <div className="flex items-end gap-2">
            <Input id="bidLabour" inputMode="numeric" label="কয়জন" placeholder="২" value={values.labourCount} onChange={(e) => set({ labourCount: digits(e.target.value).slice(0, 2) })} className="w-20 shrink-0" />
            <span className="pb-3 text-muted" aria-hidden="true">×</span>
            <Input id="bidLabourRate" inputMode="numeric" label="জন প্রতি (৳)" placeholder="যেমন: 600" value={values.labourRate} onChange={(e) => set({ labourRate: digits(e.target.value) })} className="min-w-0 flex-1" />
          </div>
          {labourTotal > 0 && <p className="text-xs text-muted">লেবার মোট: {formatMoney(labourTotal)}</p>}
        </Row>
      ) : null}

      {values.showPacking && (
        <Row name="packing" title="প্যাকিং আর খোলা-লাগানো" hint={request.packing ? "গ্রাহক চেয়েছেন — ফ্রি দিলে খালি রাখুন" : "ফ্রি দিলে খালি রাখুন"} onRemove={() => set({ showPacking: false, packingPrice: "" })}>
          <Input id="bidPacking" inputMode="numeric" aria-label="প্যাকিংয়ের দাম" placeholder="যেমন: 1000" value={values.packingPrice} onChange={(e) => set({ packingPrice: digits(e.target.value) })} />
        </Row>
      )}

      {values.showOther && (
        <Row name="other" title="অন্য খরচ" onRemove={() => set({ showOther: false, otherPrice: "", otherLabel: "" })}>
          <div className="grid gap-2 @md:grid-cols-2">
            <Input id="bidOtherLabel" aria-label="কিসের খরচ" maxLength={40} placeholder="কিসের: ফেরি, টোল…" value={values.otherLabel} onChange={(e) => set({ otherLabel: e.target.value })} />
            <Input id="bidOther" inputMode="numeric" aria-label="অন্য খরচের টাকা" placeholder="৳" value={values.otherPrice} onChange={(e) => set({ otherPrice: digits(e.target.value) })} />
          </div>
        </Row>
      )}

      {(!values.showLabour || !values.showPacking || !values.showOther) && (
        <div className="flex flex-wrap gap-2">
          {!values.showLabour && <AddLink name="labour" label="লেবার যোগ করুন" onClick={() => set({ showLabour: true, labourCount: values.labourCount || "2" })} />}
          {!values.showPacking && <AddLink name="packing" label="প্যাকিং" onClick={() => set({ showPacking: true })} />}
          {!values.showOther && <AddLink name="other" label="অন্য খরচ" onClick={() => set({ showOther: true })} />}
        </div>
      )}

      <Textarea id="bidNote" label="গ্রাহককে কিছু বলবেন (ঐচ্ছিক)" rows={2} maxLength={300} placeholder="যেমন: কাভার্ড গাড়ি, দড়ি আর কম্বল আমাদের" value={values.note} onChange={(e) => set({ note: e.target.value })} />
      <p className="text-xs text-muted">ফোন নম্বর বা link লেখা যাবে না — বাছা হলে দুজনেই নম্বর দেখবেন।</p>

      {/* মোট — নিজে যোগ হয় */}
      <div data-bid-total className="flex flex-col gap-3 rounded-xl bg-linear-to-br from-sidebar to-sidebar-end p-4 text-sidebar-foreground @lg:flex-row @lg:items-center">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-sidebar-foreground/75">গ্রাহক মোট দেখবেন</p>
          <p className="text-2xl font-bold tabular-nums">{formatMoney(total)}</p>
          <p className="truncate text-xs text-sidebar-foreground/70">
            ভাড়া {formatMoney(amountOf(values.fare))}
            {labourTotal > 0 ? ` + লেবার ${formatMoney(labourTotal)}` : ""}
            {packing > 0 ? ` + প্যাকিং ${formatMoney(packing)}` : ""}
            {other > 0 ? ` + অন্য ${formatMoney(other)}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {hasActive && (
            <Button type="button" variant="ghost" isLoading={isWithdrawing} onClick={handleWithdraw} className="flex-1 text-sidebar-foreground! hover:bg-sidebar-foreground/10! @lg:flex-none">
              দাম তুলে নিন
            </Button>
          )}
          <button type="submit" disabled={isLoading} className="inline-flex min-h-11 flex-1 items-center justify-center rounded-lg bg-sidebar-accent px-5 text-sm font-bold text-sidebar transition-opacity hover:opacity-90 disabled:opacity-60 @lg:flex-none">
            {isLoading ? "পাঠানো হচ্ছে…" : hasActive ? "দাম বদলান" : "দাম পাঠান"}
          </button>
        </div>
      </div>
    </form>
  );
};

const AnswerBox = ({ request }) => {
  const [text, setText] = useState("");
  const [answer, { isLoading }] = useAnswerBidQuestionMutation();
  const bid = request.myBid;
  if (!bid?.question) return null;
  const send = async () => {
    try {
      await answer({ code: request.code, text }).unwrap();
      toast.success("উত্তর পাঠানো হয়েছে");
    } catch (err) {
      toast.error(getErrorMessage(err, "পাঠানো যায়নি।"));
    }
  };
  return (
    <Panel title="গ্রাহকের প্রশ্ন">
      <p className="text-sm wrap-break-word">{bid.question}</p>
      {bid.answer ? (
        <p className="rounded-xl bg-background px-3 py-2 text-sm wrap-break-word">আপনার উত্তর: {bid.answer}</p>
      ) : (
        <div className="flex gap-2">
          <Input id="answerText" placeholder="উত্তর লিখুন" maxLength={300} value={text} onChange={(e) => setText(e.target.value)} className="flex-1" />
          <Button disabled={!text.trim()} isLoading={isLoading} onClick={send}>
            পাঠান
          </Button>
        </div>
      )}
    </Panel>
  );
};

// একটা অনুরোধ — বিবরণ, দাম দেওয়া, গ্রাহকের প্রশ্ন; বাছা হলে গ্রাহকের নম্বর আর ঠিকানা
// isPane — "নতুন অনুরোধ" পাতার ডান পাশে (ফেরার link লাগে না)
const RequestDetail = ({ code, isPane = false }) => {
  const { data, isLoading, error } = useGetVehicleRequestQuery(code);
  const request = data?.data;

  if (isLoading) return <Skeleton className="h-96 w-full" />;
  if (error || !request) return <p className="text-sm text-danger">{error?.data?.message ?? "অনুরোধ পাওয়া যায়নি।"}</p>;

  const myBid = request.myBid;
  const isChosen = myBid?.status === "chosen";
  const isOpen = request.status === "open";

  return (
    <div data-request-pane={isPane ? code : undefined} className="@container flex flex-col gap-4">
      {!isPane && (
        <Link href="/vehicle/requests" className="flex w-fit items-center gap-1 text-sm font-semibold text-primary hover:underline">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          নতুন অনুরোধ
        </Link>
      )}
      {request.isDirect && (
        <p data-request-direct className="rounded-lg bg-primary-soft px-3 py-2 text-sm font-semibold text-primary">
          শুধু আপনাকে পাঠানো — গ্রাহক আপনার প্রোফাইল দেখে সরাসরি অনুরোধ দিয়েছেন। ৬ ঘণ্টার মধ্যে দাম দিন।
        </p>
      )}
      <Panel title={isChosen ? "আপনাকে বাছা হয়েছে" : "কাজের বিবরণ"} hint={isOpen ? `${toBanglaNumber(request.bidCount)}/${toBanglaNumber(MAX_BIDS)}টা দাম এসেছে` : undefined}>
        <div data-request-detail>
          <RequestSummary request={request} showAddress={isChosen} />
          {request.customerTrust && (
            <p data-customer-trust className="mt-2 text-xs text-muted">
              গ্রাহক: {toBanglaNumber(request.customerTrust.bookings)}টা বুকিং
              {request.customerTrust.lastMinute ? ` · ${toBanglaNumber(request.customerTrust.lastMinute)}টা শেষ মুহূর্তে বাতিল` : ""}
              {request.customerTrust.noShows ? ` · ${toBanglaNumber(request.customerTrust.noShows)} বার পাওয়া যায়নি` : ""}
              {!request.customerTrust.lastMinute && !request.customerTrust.noShows && request.customerTrust.bookings ? " · সব ঠিক" : ""}
            </p>
          )}
        </div>
        {request.photos.length > 0 && (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {request.photos.map((url) => (
              <a key={url} href={url} target="_blank" rel="noreferrer" className="block aspect-square overflow-hidden rounded-lg border border-border">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url.replace("/upload/", "/upload/c_fill,w_240,h_240,q_auto,f_auto/")} alt="মালের ছবি" loading="lazy" className="h-full w-full object-cover" />
              </a>
            ))}
          </div>
        )}
      </Panel>
      {isChosen && <VendorBookingActions request={request} />}
      <AnswerBox request={request} />
      {isOpen && !isChosen ? (
        <Panel title={myBid?.status === "active" ? `আপনার দাম: ${formatMoney(myBid.price)}` : "আপনার দাম দিন"} hint="কেন এই দাম — ভাঙা হিসাব গ্রাহক দেখবেন। অন্য গাড়িওয়ালারা আপনার দাম দেখেন না।">
          <BidForm key={`${myBid?._id}-${myBid?.updatedAt}`} request={request} />
        </Panel>
      ) : (
        !isChosen && <p className="text-sm text-muted">{myBid?.status === "lost" ? "গ্রাহক অন্যজনকে বেছেছেন।" : "এই অনুরোধে এখন আর দাম নেওয়া হচ্ছে না।"}</p>
      )}
    </div>
  );
};

export default RequestDetail;
