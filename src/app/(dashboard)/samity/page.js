"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, Landmark, MailOpen, Plus } from "lucide-react";
import { toast } from "sonner";
import CreateSamityModal from "@/components/samity/CreateSamityModal";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { rememberWorld, samityPath } from "@/lib/navigation";
import { formatDate } from "@/lib/tenancyOptions";
import { useAnswerSamityInviteMutation, useGetMySamitiesQuery, useGetSamityInvitesQuery } from "@/redux/features/samity/samityApi";

// আমার সমিতি — যেগুলোর কমিটিতে আছি, আর আমাকে দেওয়া দাওয়াত
const SamityListPage = () => {
  const router = useRouter();
  const [isCreating, setIsCreating] = useState(false);
  const { data, isLoading } = useGetMySamitiesQuery();
  const { data: invitesData } = useGetSamityInvitesQuery();
  const [answer, { isLoading: isAnswering }] = useAnswerSamityInviteMutation();

  const samities = data?.data ?? [];
  const invites = invitesData?.data ?? [];

  const handleAnswer = async (invite, accept) => {
    try {
      const { data: result } = await answer({ id: invite._id, accept }).unwrap();
      if (accept) {
        toast.success(`${invite.samityName} এর কমিটিতে যোগ দিয়েছেন`);
        rememberWorld("samity");
        router.push(samityPath(result.samityId));
      } else {
        toast.success("দাওয়াত ফিরিয়ে দিয়েছেন");
      }
    } catch (err) {
      toast.error(getErrorMessage(err, "হয়নি। আবার চেষ্টা করুন।"));
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="আমার সমিতি"
        description="যে দোকান মালিক সমিতির কমিটিতে আছেন"
        action={
          <Button onClick={() => setIsCreating(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            নতুন সমিতি
          </Button>
        }
      />

      {invites.length > 0 && (
        <Card flush data-samity-invites className="overflow-hidden">
          <h2 className="flex items-center gap-2 border-b border-border px-4 py-3 text-base font-bold">
            <MailOpen className="h-5 w-5 text-primary" aria-hidden="true" />
            কমিটিতে দাওয়াত
          </h2>
          <ul className="divide-y divide-border">
            {invites.map((invite) => (
              <li key={invite._id} data-samity-invite className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-semibold wrap-break-word">{invite.samityName}</p>
                  <p className="text-sm text-muted">
                    {invite.invitedByName} দাওয়াত দিয়েছেন · পদ: {invite.roleNames.join(", ")} · {formatDate(invite.expiresAt)} পর্যন্ত
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button size="sm" variant="outline" disabled={isAnswering} onClick={() => handleAnswer(invite, false)}>
                    ফিরিয়ে দিন
                  </Button>
                  <Button size="sm" isLoading={isAnswering} onClick={() => handleAnswer(invite, true)}>
                    যোগ দিন
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {isLoading ? (
        <Skeleton className="h-40 w-full rounded-2xl" />
      ) : samities.length === 0 ? (
        <Card>
          <EmptyState
            icon={Landmark}
            title="এখনো কোনো সমিতি নেই"
            description="সমিতি খুলে কমিটির অন্যদের email দিয়ে দাওয়াত দিন। কেউ দাওয়াত দিলে এখানেই দেখাবে।"
            action={<Button onClick={() => setIsCreating(true)}>সমিতি খুলুন</Button>}
          />
        </Card>
      ) : (
        <div data-samity-list className="grid gap-3 sm:grid-cols-2">
          {samities.map((samity) => (
            <Link key={samity._id} href={samityPath(samity._id)} className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card transition-colors hover:border-primary">
              <span className="flex min-w-0 items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                  <Landmark className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-base font-semibold wrap-break-word">{samity.name}</span>
                  <span className="block text-sm text-muted">
                    {samity.marketName}
                    {samity.area ? `, ${samity.area}` : ""}
                  </span>
                  <Badge variant="info" className="mt-1">
                    {samity.myRoles.join(", ")}
                  </Badge>
                </span>
              </span>
              <ChevronRight className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
            </Link>
          ))}
        </div>
      )}

      {isCreating && <CreateSamityModal onClose={() => setIsCreating(false)} />}
    </div>
  );
};

export default SamityListPage;
