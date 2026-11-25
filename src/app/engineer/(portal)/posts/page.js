"use client";

import Link from "next/link";
import { Inbox } from "lucide-react";
import BuildSummary from "@/components/build/BuildSummary";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import { useGetBuildFeedQuery } from "@/redux/features/build/buildApi";

// নতুন কাজ — নিজের ধরন আর জেলায় গ্রাহকের প্রকল্প পোস্ট; নতুন আগে
const EngineerPostsPage = () => {
  const { data, isLoading } = useGetBuildFeedQuery(undefined, { pollingInterval: 300000, refetchOnMountOrArgChange: 30 });
  const rows = data?.data ?? [];

  return (
    <>
      <PageHeader title="নতুন কাজ" description="আপনার কাজের ধরন আর জেলায় গ্রাহকের প্রকল্প। আগ্রহী হলে সাড়া দিন, সাথে আপনার মিলে যাওয়া প্রকল্প দেখান — গ্রাহক বাছলে দুজনেই নম্বর পাবেন।" />
      {isLoading ? (
        <Skeleton className="h-48 w-full" />
      ) : rows.length === 0 ? (
        <EmptyState icon={Inbox} title="এখন কোনো নতুন প্রকল্প নেই" description="নতুন প্রকল্প এলে নোটিশ পাবেন। প্রোফাইলে কাজের ধরন আর জেলা ঠিক আছে কি না দেখে নিন।" />
      ) : (
        <div data-build-feed className="flex flex-col gap-3">
          {rows.map((post) => (
            <Card key={post.code} className="p-0!">
              <Link href={`/engineer/posts/${post.code}`} data-build-open={post.code} className="block p-4 hover:bg-primary-soft">
                <BuildSummary post={post} isShort />
              </Link>
            </Card>
          ))}
        </div>
      )}
    </>
  );
};

export default EngineerPostsPage;
