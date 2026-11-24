"use client";

import Link from "next/link";
import { ChevronRight, Inbox } from "lucide-react";
import RequestSummary from "@/components/vehicle/RequestSummary";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import { formatMoney } from "@/lib/formatMoney";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useGetVehicleRequestsQuery } from "@/redux/features/vehicle/vehicleApi";

// নতুন অনুরোধ — আপনার গ্যারেজের নাগালে, গাড়ি আর গন্তব্য মেলে এমন খোলা কাজ; কাছের আগে
const VehicleRequestsPage = () => {
  const { data, isLoading } = useGetVehicleRequestsQuery(undefined, { pollingInterval: 120000, refetchOnMountOrArgChange: 30 });
  const rows = data?.data ?? [];

  return (
    <>
      <PageHeader title="নতুন অনুরোধ" description="আপনার এলাকার খোলা শিফটিং — দাম দিন। অন্য গাড়িওয়ালারা আপনার দাম দেখেন না।" />
      {isLoading ? (
        <Skeleton className="h-48 w-full" />
      ) : rows.length === 0 ? (
        <EmptyState icon={Inbox} title="এখন কোনো খোলা অনুরোধ নেই" description="নতুন অনুরোধ এলে নোটিশ পাবেন। গ্যারেজ আর কত দূর যান — প্রোফাইলে ঠিক আছে কি না দেখুন।" />
      ) : (
        <div data-request-feed className="flex flex-col gap-3">
          {rows.map((request) => (
            <Card key={request.code} className="p-0!">
              <Link href={`/vehicle/requests/${request.code}`} data-request={request.code} className="flex items-center gap-3 p-4 hover:bg-primary-soft">
                <div className="min-w-0 flex-1">
                  <RequestSummary request={request} />
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1 text-xs">
                  {request.myBid ? (
                    <span className="rounded-full bg-success-soft px-2.5 py-0.5 font-semibold text-success-foreground">আপনার দাম {formatMoney(request.myBid.price)}</span>
                  ) : (
                    <span className="rounded-full bg-primary px-2.5 py-0.5 font-semibold text-primary-foreground">দাম দিন</span>
                  )}
                  <span className="text-muted">{toBanglaNumber(request.bidCount)}/১০ দাম</span>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
              </Link>
            </Card>
          ))}
        </div>
      )}
    </>
  );
};

export default VehicleRequestsPage;
