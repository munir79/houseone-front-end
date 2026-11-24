"use client";

import Link from "next/link";
import { Inbox } from "lucide-react";
import JobSummary from "@/components/job/JobSummary";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import { useGetNearbyJobsQuery } from "@/redux/features/job/jobApi";

// কাছের কাজ — নিজের এলাকা আর কাজের ধরনে খোলা পোস্ট; নতুন আগে, সাড়া দেওয়াগুলো নিচে
const MistriJobsPage = () => {
  const { data, isLoading } = useGetNearbyJobsQuery(undefined, { pollingInterval: 120000, refetchOnMountOrArgChange: 30 });
  const rows = data?.data ?? [];

  return (
    <>
      <PageHeader title="কাছের কাজ" description="আপনার এলাকা আর কাজের ধরনে গ্রাহকের পোস্ট। পারলে &quot;আমি পারব&quot; চাপুন — গ্রাহক বাছলে দুজনেই নম্বর পাবেন, দাম ফোনে ঠিক করবেন।" />
      {isLoading ? (
        <Skeleton className="h-48 w-full" />
      ) : rows.length === 0 ? (
        <EmptyState icon={Inbox} title="এখন কাছে কোনো কাজ নেই" description="নতুন কাজ এলে নোটিশ পাবেন। প্রোফাইলে কাজের ধরন আর এলাকা ঠিক আছে কি না দেখে নিন।" />
      ) : (
        <div data-job-feed className="flex flex-col gap-3">
          {rows.map((job) => (
            <Card key={job.code} className="p-0!">
              <Link href={`/mistri/jobs/${job.code}`} data-job-open={job.code} className="block p-4 hover:bg-primary-soft">
                <JobSummary job={job} isShort />
              </Link>
            </Card>
          ))}
        </div>
      )}
    </>
  );
};

export default MistriJobsPage;
