"use client";

import Link from "next/link";
import { ChevronRight, ClipboardList, Hand, HardHat, Truck } from "lucide-react";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import LinkButton from "@/components/ui/LinkButton";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import { BUILD_STATUS, buildPath } from "@/lib/buildOptions";
import { BOOKING_KINDS, BOOKING_SLOTS, BOOKING_STATUS, dayText, labelOf } from "@/lib/bookingOptions";
import { cn } from "@/lib/cn";
import { JOB_STATUS, jobPath, whenText } from "@/lib/jobOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useGetMyBookingsQuery } from "@/redux/features/booking/bookingApi";
import { useGetMyBuildPostsQuery } from "@/redux/features/build/buildApi";
import { useGetMyJobPostsQuery } from "@/redux/features/job/jobApi";

const Row = ({ href, title, sub, status, extra, ...props }) => (
  <li>
    <Link href={href} className="flex items-center gap-3 px-4 py-3 hover:bg-primary-soft" {...props}>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold wrap-break-word">{title}</span>
        <span className="block text-xs text-muted">{sub}</span>
      </span>
      <span className="flex shrink-0 flex-col items-end gap-1">
        <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", status.tone)}>{status.label}</span>
        {extra && <span className="text-xs text-muted">{extra}</span>}
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
    </Link>
  </li>
);

// আমার বুকিং — মিস্ত্রির পোস্ট আর শিফটিংয়ের অনুরোধ, অবস্থা আর কতজন সাড়া/দাম দিয়েছেন
const MyBookingsPage = () => {
  const { data, isLoading } = useGetMyBookingsQuery(undefined, { refetchOnMountOrArgChange: 30 });
  const { data: jobData, isLoading: isJobsLoading } = useGetMyJobPostsQuery(undefined, { refetchOnMountOrArgChange: 30 });
  const { data: buildData, isLoading: isBuildsLoading } = useGetMyBuildPostsQuery(undefined, { refetchOnMountOrArgChange: 30 });
  const rows = data?.data ?? [];
  const jobs = jobData?.data ?? [];
  const builds = buildData?.data ?? [];

  return (
    <>
      <PageHeader
        title="আমার বুকিং"
        action={
          <div className="flex flex-wrap gap-2">
            <LinkButton href="/booking/build/new" variant="outline">
              <HardHat className="h-4 w-4" aria-hidden="true" />
              নির্মাণ প্রকল্প
            </LinkButton>
            <LinkButton href="/booking/mistri/new" variant="outline">
              <Hand className="h-4 w-4" aria-hidden="true" />
              মিস্ত্রি ডাকুন
            </LinkButton>
            <LinkButton href="/booking/new">
              <Truck className="h-4 w-4" aria-hidden="true" />
              শিফটিং বুক করুন
            </LinkButton>
          </div>
        }
      />
      {isLoading || isJobsLoading || isBuildsLoading ? (
        <Skeleton className="h-40 w-full" />
      ) : rows.length === 0 && jobs.length === 0 && builds.length === 0 ? (
        <EmptyState icon={ClipboardList} title="এখনো কিছু নেই" description="মিস্ত্রি ডাকুন, শিফটিং বুক করুন বা নির্মাণ প্রকল্প পোস্ট করুন — মিলে যাওয়া মানুষেরা সাড়া দেবেন।" />
      ) : (
        <>
          {jobs.length > 0 && (
            <section className="flex flex-col gap-2">
              <h2 className="text-sm font-semibold text-muted">মিস্ত্রির কাজ</h2>
              <Card flush className="overflow-hidden">
                <ul data-job-list className="divide-y divide-border">
                  {jobs.map((job) => (
                    <Row
                      key={job.code}
                      href={jobPath(job.code)}
                      data-job-row={job.code}
                      title={`${job.workTypeName} · ${job.areaName}`}
                      sub={whenText(job)}
                      status={JOB_STATUS[job.status] ?? JOB_STATUS.open}
                      extra={job.status === "open" ? `${toBanglaNumber(job.responseCount)} জন সাড়া` : null}
                    />
                  ))}
                </ul>
              </Card>
            </section>
          )}
          {builds.length > 0 && (
            <section className="flex flex-col gap-2">
              <h2 className="text-sm font-semibold text-muted">নির্মাণ প্রকল্প</h2>
              <Card flush className="overflow-hidden">
                <ul data-build-list className="divide-y divide-border">
                  {builds.map((build) => (
                    <Row
                      key={build.code}
                      href={buildPath(build.code)}
                      data-build-row={build.code}
                      title={`${build.needName} · ${build.areaName}`}
                      sub={`${build.district}${build.floors ? ` · ${toBanglaNumber(build.floors)} তলা` : ""}`}
                      status={BUILD_STATUS[build.status] ?? BUILD_STATUS.open}
                      extra={build.status === "open" ? `${toBanglaNumber(build.responseCount)} জন আগ্রহী` : null}
                    />
                  ))}
                </ul>
              </Card>
            </section>
          )}
          {rows.length > 0 && (
            <section className="flex flex-col gap-2">
              <h2 className="text-sm font-semibold text-muted">শিফটিং</h2>
              <Card flush className="overflow-hidden">
                <ul data-booking-list className="divide-y divide-border">
                  {rows.map((row) => (
                    <Row
                      key={row.code}
                      href={`/booking/${row.code}`}
                      data-booking-row={row.code}
                      title={`${row.from.areaName} → ${row.to.areaName}`}
                      sub={`${labelOf(BOOKING_KINDS, row.kind)} · ${dayText(row.day)} · ${labelOf(BOOKING_SLOTS, row.slot)}`}
                      status={BOOKING_STATUS[row.status] ?? BOOKING_STATUS.open}
                      extra={row.status === "open" ? `${toBanglaNumber(row.bidCount)}টা দাম` : null}
                    />
                  ))}
                </ul>
              </Card>
            </section>
          )}
        </>
      )}
    </>
  );
};

export default MyBookingsPage;
