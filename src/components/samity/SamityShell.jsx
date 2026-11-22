"use client";

import { Landmark, SearchX } from "lucide-react";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import DetailHeader from "@/components/ui/DetailHeader";
import EmptyState from "@/components/ui/EmptyState";
import LinkButton from "@/components/ui/LinkButton";
import Skeleton from "@/components/ui/Skeleton";
import { useSamity } from "@/hooks/useSamity";

// সমিতির প্রতিটা পাতার কাঠামো — নাম, আমার পদ; ভেতরে পাতার নিজের অংশ
// children — (samity, can) => পাতার অংশ
const SamityShell = ({ title, actions, children }) => {
  const { samity, error, isLoading, can } = useSamity();

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-14 w-1/2 rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (error || !samity) {
    return (
      <Card>
        <EmptyState icon={SearchX} title="সমিতি পাওয়া যায়নি" description="হয়তো আপনি এই সমিতির কমিটিতে আর নেই।" action={<LinkButton href="/samity">আমার সমিতি</LinkButton>} />
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <DetailHeader
        compact
        icon={Landmark}
        title={title ?? samity.name}
        subtitle={`${samity.name !== (title ?? samity.name) ? `${samity.name} · ` : ""}${samity.marketName}${samity.area ? `, ${samity.area}` : ""}`}
        badge={<Badge variant="info">{samity.me.roleNames.join(", ")}</Badge>}
        actions={typeof actions === "function" ? actions(samity, can) : actions}
      />
      {children(samity, can)}
    </div>
  );
};

export default SamityShell;
