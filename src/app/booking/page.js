"use client";

import Link from "next/link";
import { ChevronRight, ClipboardList, Plus } from "lucide-react";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import LinkButton from "@/components/ui/LinkButton";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import { BOOKING_KINDS, BOOKING_SLOTS, BOOKING_STATUS, dayText, labelOf } from "@/lib/bookingOptions";
import { cn } from "@/lib/cn";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useGetMyBookingsQuery } from "@/redux/features/booking/bookingApi";

// আমার বুকিং — সব অনুরোধ, অবস্থা আর কয়টা দাম এসেছে
const MyBookingsPage = () => {
  const { data, isLoading } = useGetMyBookingsQuery(undefined, { refetchOnMountOrArgChange: 30 });
  const rows = data?.data ?? [];

  return (
    <>
      <PageHeader
        title="আমার বুকিং"
        action={
          <LinkButton href="/booking/new">
            <Plus className="h-4 w-4" aria-hidden="true" />
            নতুন অনুরোধ
          </LinkButton>
        }
      />
      {isLoading ? (
        <Skeleton className="h-40 w-full" />
      ) : rows.length === 0 ? (
        <EmptyState icon={ClipboardList} title="এখনো কোনো অনুরোধ নেই" description="শিফটিং বুক করুন — কাছের গাড়িওয়ালারা দাম পাঠাবেন।" />
      ) : (
        <Card flush className="overflow-hidden">
          <ul data-booking-list className="divide-y divide-border">
            {rows.map((row) => {
              const status = BOOKING_STATUS[row.status] ?? BOOKING_STATUS.open;
              return (
                <li key={row.code}>
                  <Link href={`/booking/${row.code}`} data-booking-row={row.code} className="flex items-center gap-3 px-4 py-3 hover:bg-primary-soft">
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold wrap-break-word">
                        {row.from.areaName} → {row.to.areaName}
                      </span>
                      <span className="block text-xs text-muted">
                        {labelOf(BOOKING_KINDS, row.kind)} · {dayText(row.day)} · {labelOf(BOOKING_SLOTS, row.slot)}
                      </span>
                    </span>
                    <span className="flex shrink-0 flex-col items-end gap-1">
                      <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", status.tone)}>{status.label}</span>
                      {row.status === "open" && <span className="text-xs text-muted">{toBanglaNumber(row.bidCount)}টা দাম</span>}
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </>
  );
};

export default MyBookingsPage;
