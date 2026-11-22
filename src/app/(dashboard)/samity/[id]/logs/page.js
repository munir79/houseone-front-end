"use client";

import { BookOpen } from "lucide-react";
import SamityShell from "@/components/samity/SamityShell";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Skeleton from "@/components/ui/Skeleton";
import { formatMoney } from "@/lib/formatMoney";
import { useGetSamityLogsQuery } from "@/redux/features/samity/samityApi";

const timeText = (date) => new Date(date).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Dhaka" });

// কাজের খাতা — কে কী করলেন; কেউ মুছতে পারেন না
const Logs = ({ samity }) => {
  const { data, isLoading } = useGetSamityLogsQuery(samity._id);
  const logs = data?.data ?? [];
  if (isLoading) return <Skeleton className="h-64 w-full rounded-2xl" />;
  return (
    <Card flush className="overflow-hidden">
      {logs.length === 0 ? (
        <EmptyState icon={BookOpen} title="এখনো কিছু নেই" description="টাকা নেওয়া, খরচ, কমিটির বদল — সব এখানে নামসহ থাকবে।" />
      ) : (
        <ul data-samity-logs className="divide-y divide-border">
          {logs.map((log) => (
            <li key={log._id} data-samity-log={log.action} className="flex items-start justify-between gap-3 px-4 py-3">
              <span className="min-w-0">
                <span className="block text-sm">
                  <span className="font-semibold">{log.actorName}</span> {log.text}
                </span>
                <span className="block text-xs text-muted">{timeText(log.createdAt)}</span>
              </span>
              {log.amount !== null && log.amount !== undefined && <span className="shrink-0 text-sm font-semibold tabular-nums">{formatMoney(log.amount)}</span>}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
};

const SamityLogsPage = () => (
  <SamityShell title="কাজের খাতা">
    {(samity) => (
      <>
        <p className="-mt-2 text-sm text-muted">সমিতির প্রতিটা কাজ নামসহ — কেউ মুছতে পারেন না।</p>
        <Logs samity={samity} />
      </>
    )}
  </SamityShell>
);

export default SamityLogsPage;
