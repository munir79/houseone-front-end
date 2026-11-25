"use client";

import Link from "next/link";
import { Hand } from "lucide-react";
import BuildSummary from "@/components/build/BuildSummary";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import { useGetMyBuildResponsesQuery } from "@/redux/features/build/buildApi";

// আমার সাড়া — কোন প্রকল্পে আগ্রহী বলেছি, গ্রাহক যোগাযোগ করেছেন কি না, কাজ পেয়েছি কি না
const EngineerResponsesPage = () => {
  const { data, isLoading } = useGetMyBuildResponsesQuery(undefined, { refetchOnMountOrArgChange: 30 });
  const rows = data?.data ?? [];

  return (
    <>
      <PageHeader title="আমার সাড়া" description="গ্রাহক যোগাযোগ করলে এখানে তাঁর নাম আর নম্বর দেখবেন।" />
      {isLoading ? (
        <Skeleton className="h-48 w-full" />
      ) : rows.length === 0 ? (
        <EmptyState icon={Hand} title="এখনো সাড়া দেননি" description="নতুন কাজ পাতা থেকে মিলে যাওয়া প্রকল্পে সাড়া দিন।" />
      ) : (
        <div data-build-my-responses className="flex flex-col gap-3">
          {rows.map((post) => (
            <Card key={post.code} className="p-0!">
              <Link href={`/engineer/posts/${post.code}`} className="block p-4 hover:bg-primary-soft">
                <BuildSummary post={post} isShort />
                {post.contactPhone && (
                  <p className="mt-2 rounded-xl bg-success-soft px-3 py-2 text-sm font-semibold text-success-foreground">
                    গ্রাহক যোগাযোগ করেছেন: {post.contactName} · {post.contactPhone}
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

export default EngineerResponsesPage;
