"use client";

import ResponseBoard from "@/components/provider/ResponseBoard";
import PageHeader from "@/components/ui/PageHeader";
import { dayText } from "@/lib/bookingOptions";
import { formatMoney } from "@/lib/formatMoney";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useGetMyVehicleProfileQuery, useGetVehicleBidBoardQuery, useHideVehicleBidsMutation } from "@/redux/features/vehicle/vehicleApi";

const TABS = [
  { value: "waiting", label: "অপেক্ষায়" },
  { value: "chosen", label: "বাছা হয়েছে" },
  { value: "done", label: "শেষ / বাদ" },
];

const MUTED = "bg-background text-muted";
const HOUR_MS = 60 * 60 * 1000;
// "ভাড়া ৳৩,০০০ + লেবার ৳১,২০০" — পুরনো বিডে ভাঙা হিসাব নেই
const breakdownOf = (bid) => {
  if (bid.fare === null || bid.fare === undefined) return "";
  const parts = [`ভাড়া ${formatMoney(bid.fare)}`, bid.labourCount > 0 && `লেবার ${formatMoney(bid.labourCount * bid.labourRate)}`, bid.packingPrice > 0 && `প্যাকিং ${formatMoney(bid.packingPrice)}`, bid.otherPrice > 0 && `${bid.otherLabel} ${formatMoney(bid.otherPrice)}`].filter(Boolean);
  return parts.length > 1 ? ` (${parts.join(" + ")})` : "";
};
// অপেক্ষায় — কয়টা দাম এসেছে, বিড বন্ধ হতে কত বাকি
const waitingOf = (bid) => {
  const left = new Date(bid.request.bidsCloseAt).getTime() - Date.now();
  const time = left < HOUR_MS ? "১ ঘণ্টার কম বাকি" : left < 24 * HOUR_MS ? `আর ${toBanglaNumber(Math.floor(left / HOUR_MS))} ঘণ্টা` : `আর ${toBanglaNumber(Math.floor(left / (24 * HOUR_MS)))} দিন`;
  return ` · ${toBanglaNumber(bid.request.bidCount)}/১০ দাম · ${time}`;
};
const statusOf = (bid) => {
  if (bid.tab === "waiting") return { label: "অপেক্ষায়", tone: "bg-primary-soft text-primary" };
  if (bid.tab === "chosen") return { label: bid.request.status === "done" ? "কাজ শেষ" : "বাছা হয়েছে", tone: "bg-success-soft text-success-foreground" };
  if (bid.status === "lost") return { label: "অন্যজনকে বাছা হয়েছে", tone: MUTED };
  if (bid.status === "withdrawn") return { label: "তুলে নিয়েছেন", tone: MUTED };
  if (bid.status === "cancelled") return { label: "আপনি বাতিল করেছেন", tone: MUTED };
  if (bid.request.status === "cancelled") return { label: "গ্রাহক বাতিল করেছেন", tone: MUTED };
  return { label: "মেয়াদ শেষ", tone: MUTED };
};

// আমার বিড — অপেক্ষায়, বাছা হয়েছে, শেষ/বাদ; খোঁজা, পাতা; শেষ হওয়াগুলো তালিকা থেকে সরানো
const VehicleBidsPage = () => {
  const { data } = useGetMyVehicleProfileQuery();
  const isCompany = data?.data?.kind === "company";
  const describe = (bid) => ({
    id: bid._id,
    title: `${bid.request.from.areaName} → ${bid.request.to.areaName}`,
    place: bid.request.from.district === bid.request.to.district ? bid.request.from.district : `${bid.request.from.district} → ${bid.request.to.district}`,
    extra: `${formatMoney(bid.price)}${breakdownOf(bid)} · ${dayText(bid.request.day)}${bid.tab === "waiting" ? waitingOf(bid) : ""}${isCompany && bid.placedBy ? ` · দাম দিয়েছেন ${bid.placedBy}` : ""}`,
    contact: bid.request.contactPhone ? { name: bid.request.contactName, phone: bid.request.contactPhone } : null,
    status: statusOf(bid),
    href: `/vehicle/requests/${bid.request.code}`,
    message: `আসসালামু আলাইকুম, Grihox এ আপনার শিফটিংয়ের বুকিং — ${bid.request.from.areaName} → ${bid.request.to.areaName}`,
  });

  return (
    <>
      <PageHeader title="আমার বিড" description="গ্রাহক বাছার আগে পর্যন্ত দাম বদলানো বা তুলে নেওয়া যায়। বাছা হলে গ্রাহকের নম্বর এখানেই।" />
      <ResponseBoard
        tabs={TABS}
        useBoard={useGetVehicleBidBoardQuery}
        useHide={useHideVehicleBidsMutation}
        describe={describe}
        whenLabel="বিড দিয়েছেন"
        searchPlaceholder="এলাকা, জেলা বা গ্রাহকের নাম"
        emptyText={{ waiting: "নতুন অনুরোধ পাতা থেকে দাম দিন।", chosen: "গ্রাহক বাছলে এখানে আসবে — বুকিং পাতাতেও দেখবেন।", done: "শেষ হওয়া বিড এখানে থাকে — ৯০ দিন পরে নিজে থেকে সরে যায়।" }}
        doneHint="শেষ হওয়া বিড ৯০ দিন পরে নিজে থেকে সরে যায়। চাইলে এখনই সরাতে পারেন — শুধু আপনার তালিকা থেকে।"
      />
    </>
  );
};

export default VehicleBidsPage;
