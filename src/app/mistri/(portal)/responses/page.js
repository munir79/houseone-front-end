"use client";

import Link from "next/link";
import { Hand } from "lucide-react";
import JobSummary from "@/components/job/JobSummary";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import { useGetMyJobResponsesQuery } from "@/redux/features/job/jobApi";

// আমার সাড়া — কোন কাজে "আমি পারব" বলেছি, গ্রাহক নম্বর নিয়েছেন কি না, কাজ পেয়েছি কি না
const MistriResponsesPage = () => {
  const { data, isLoading } = useGetMyJobResponsesQuery(undefined, { refetchOnMountOrArgChange: 30 });
  const rows = data?.data ?? [];

  return (
    <>
      <PageHeader title="আমার সাড়া" description="গ্রাহক যোগাযোগ করলে এখানে তাঁর নাম আর নম্বর দেখবেন।" />
      {isLoading ? (
        <Skeleton className="h-48 w-full" />
      ) : rows.length === 0 ? (
        <EmptyState icon={Hand} title="এখনো সাড়া দেননি" description="কাছের কাজ পাতা থেকে পছন্দের কাজে &quot;আমি পারব&quot; চাপুন।" />
      ) : (
        <div data-my-responses className="flex flex-col gap-3">
          {rows.map((job) => (
            <Card key={job.code} className="p-0!">
              <Link href={`/mistri/jobs/${job.code}`} className="block p-4 hover:bg-primary-soft">
                <JobSummary job={job} isShort />
                {job.contactPhone && (
                  <p data-response-contact className="mt-2 rounded-xl bg-success-soft px-3 py-2 text-sm font-semibold text-success-foreground">
                    গ্রাহক যোগাযোগ করেছেন: {job.contactName} · {job.contactPhone}
                  </p>
                )}
              </Link>
            </Card>
          ))}
        </div>
      )}
    </>
  );
};

export default MistriResponsesPage;
