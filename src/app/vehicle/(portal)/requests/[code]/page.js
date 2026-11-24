"use client";

import { use, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { Panel } from "@/components/provider/FormParts";
import RequestSummary from "@/components/vehicle/RequestSummary";
import VendorBookingActions from "@/components/vehicle/VendorBookingActions";
import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Skeleton from "@/components/ui/Skeleton";
import Textarea from "@/components/ui/Textarea";
import { formatMoney } from "@/lib/formatMoney";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { typeName } from "@/lib/vehicleOptions";
import { useAnswerBidQuestionMutation, useGetVehicleRequestQuery, usePlaceBidMutation, useWithdrawBidMutation } from "@/redux/features/vehicle/vehicleApi";

const formOf = (request) => {
  const bid = request.myBid?.status === "active" ? request.myBid : null;
  return {
    price: bid?.price ?? "",
    vehicleType: bid?.vehicleType ?? (request.vehicleTypes.includes(request.vehicleType) ? request.vehicleType : request.vehicleTypes[0] ?? ""),
    labourCount: bid?.labourCount ?? (request.labourLoad || request.labourUnload ? 2 : 0),
    includesLoad: bid?.includesLoad ?? request.labourLoad,
    includesUnload: bid?.includesUnload ?? request.labourUnload,
    includesPacking: bid?.includesPacking ?? request.packing,
    note: bid?.note ?? "",
  };
};

// দাম দেওয়া — বাছার আগে পর্যন্ত বদলানো বা তুলে নেওয়া যায়
const BidForm = ({ request }) => {
  const [values, setValues] = useState(() => formOf(request));
  const [placeBid, { isLoading }] = usePlaceBidMutation();
  const [withdraw, { isLoading: isWithdrawing }] = useWithdrawBidMutation();
  const hasActive = request.myBid?.status === "active";
  const set = (patch) => setValues((prev) => ({ ...prev, ...patch }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      await placeBid({ code: request.code, ...values, price: Number(values.price), labourCount: Number(values.labourCount || 0) }).unwrap();
      toast.success(hasActive ? "দাম বদলানো হয়েছে" : "দাম পাঠানো হয়েছে — গ্রাহক বাছলে জানাব");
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

  return (
    <form data-bid-form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <Input id="bidPrice" type="number" inputMode="numeric" min="100" label="মোট দাম (৳)" placeholder="যেমন: 4500" value={values.price} onChange={(e) => set({ price: e.target.value })} />
        <Select id="bidVehicle" label="কোন গাড়ি যাবে" options={request.vehicleTypes.map((key) => ({ value: key, label: typeName(key) }))} value={values.vehicleType} onChange={(e) => set({ vehicleType: e.target.value })} />
        <Input id="bidLabour" type="number" inputMode="numeric" min="0" max="30" label="কয়জন লোক" value={values.labourCount} onChange={(e) => set({ labourCount: e.target.value })} />
      </div>
      <div className="flex flex-col gap-1">
        <Checkbox id="bidLoad" label="মাল তোলা দামের মধ্যে" checked={values.includesLoad} onChange={(e) => set({ includesLoad: e.target.checked })} />
        <Checkbox id="bidUnload" label="মাল নামানো দামের মধ্যে" checked={values.includesUnload} onChange={(e) => set({ includesUnload: e.target.checked })} />
        <Checkbox id="bidPacking" label="প্যাকিং আর খোলা-লাগানো দামের মধ্যে" checked={values.includesPacking} onChange={(e) => set({ includesPacking: e.target.checked })} />
      </div>
      <Textarea id="bidNote" label="গ্রাহককে কিছু বলবেন (ঐচ্ছিক)" rows={2} maxLength={300} placeholder="যেমন: কাভার্ড গাড়ি, দড়ি আর কম্বল আমাদের" value={values.note} onChange={(e) => set({ note: e.target.value })} />
      <p className="text-xs text-muted">ফোন নম্বর বা link লেখা যাবে না — বাছা হলে দুজনেই নম্বর দেখবেন।</p>
      <div className="flex flex-wrap justify-end gap-2">
        {hasActive && (
          <Button type="button" variant="ghost" isLoading={isWithdrawing} onClick={handleWithdraw}>
            দাম তুলে নিন
          </Button>
        )}
        <Button type="submit" isLoading={isLoading} className="w-full sm:w-fit">
          {hasActive ? "দাম বদলান" : "দাম পাঠান"}
        </Button>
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
const VehicleRequestPage = ({ params }) => {
  const { code } = use(params);
  const { data, isLoading, error } = useGetVehicleRequestQuery(code);
  const request = data?.data;

  if (isLoading) return <Skeleton className="h-64 w-full" />;
  if (error || !request) return <p className="text-sm text-danger">{error?.data?.message ?? "অনুরোধ পাওয়া যায়নি।"}</p>;

  const myBid = request.myBid;
  const isChosen = myBid?.status === "chosen";
  const isOpen = request.status === "open";

  return (
    <>
      <Link href="/vehicle/requests" className="flex w-fit items-center gap-1 text-sm font-semibold text-primary hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        নতুন অনুরোধ
      </Link>
      <Panel title={isChosen ? "আপনাকে বাছা হয়েছে" : "কাজের বিবরণ"} hint={isOpen ? `${toBanglaNumber(request.bidCount)}/১০টা দাম এসেছে` : undefined}>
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
        <Panel title={myBid?.status === "active" ? `আপনার দাম: ${formatMoney(myBid.price)}` : "আপনার দাম দিন"}>
          <BidForm key={`${myBid?._id}-${myBid?.updatedAt}`} request={request} />
        </Panel>
      ) : (
        !isChosen && <p className="text-sm text-muted">{myBid?.status === "lost" ? "গ্রাহক অন্যজনকে বেছেছেন।" : "এই অনুরোধে এখন আর দাম নেওয়া হচ্ছে না।"}</p>
      )}
    </>
  );
};

export default VehicleRequestPage;
