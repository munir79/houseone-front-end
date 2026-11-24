"use client";

import { useState } from "react";
import Link from "next/link";
import { Gavel } from "lucide-react";
import RequestSummary from "@/components/vehicle/RequestSummary";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import SegmentedControl from "@/components/ui/SegmentedControl";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/formatMoney";
import { useGetMyVehicleBidsQuery, useGetMyVehicleProfileQuery } from "@/redux/features/vehicle/vehicleApi";

const STATUS = { active: { label: "অপেক্ষায়", tone: "bg-primary-soft text-primary" }, lost: { label: "অন্যজনকে বাছা হয়েছে", tone: "bg-background text-muted" }, withdrawn: { label: "তুলে নিয়েছেন", tone: "bg-background text-muted" } };
const FILTERS = { অপেক্ষায়: "active", সব: "all" };

// আমার বিড — অপেক্ষায় থাকা আর আগের; বাছা হলে "বুকিং" পাতায়
const VehicleBidsPage = () => {
  const [filter, setFilter] = useState("অপেক্ষায়");
  const { data, isLoading } = useGetMyVehicleBidsQuery(undefined, { refetchOnMountOrArgChange: 30 });
  const { data: mine } = useGetMyVehicleProfileQuery();
  const isCompany = mine?.data?.kind === "company";
  const rows = (data?.data ?? []).filter((bid) => FILTERS[filter] === "all" || bid.status === FILTERS[filter]);

  return (
    <>
      <PageHeader title="আমার বিড" description="গ্রাহক বাছার আগে পর্যন্ত দাম বদলানো বা তুলে নেওয়া যায়।" action={<SegmentedControl options={Object.keys(FILTERS)} value={filter} onChange={setFilter} label="কোন বিড" />} />
      {isLoading ? (
        <Skeleton className="h-48 w-full" />
      ) : rows.length === 0 ? (
        <EmptyState icon={Gavel} title="কোনো বিড নেই" description="নতুন অনুরোধ পাতা থেকে দাম দিন।" />
      ) : (
        <div data-my-bids className="flex flex-col gap-3">
          {rows.map((bid) => (
            <Card key={bid._id} className="p-0!">
              <Link href={`/vehicle/requests/${bid.request.code}`} className="flex flex-col gap-2 p-4 hover:bg-primary-soft sm:flex-row sm:items-start">
                <div className="min-w-0 flex-1">
                  <RequestSummary request={bid.request} />
                  {isCompany && bid.placedBy && <p className="mt-1 text-xs text-muted">দাম দিয়েছেন: {bid.placedBy}</p>}
                </div>
                <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end">
                  <span className="text-lg font-bold">{formatMoney(bid.price)}</span>
                  <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", STATUS[bid.status]?.tone)}>{STATUS[bid.status]?.label}</span>
                </div>
              </Link>
            </Card>
          ))}
        </div>
      )}
    </>
  );
};

export default VehicleBidsPage;
