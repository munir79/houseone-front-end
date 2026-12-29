"use client";

import { Check, GitCompareArrows } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/cn";
import { COMPARE_KINDS } from "@/lib/compareKinds";
import { MAX_COMPARE, commonGroups, useCompareTray } from "@/lib/compareTray";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

// "তুলনায় যোগ" — আবার চাপলে বাদ; অন্য ধরনের হলে বলে দেয়, চাইলে নতুন তালিকা
// item — { code, name, photo, groups }
const CompareButton = ({ kind, item, className }) => {
  const tray = useCompareTray(kind);
  const isIn = tray.has(item.code);

  const toggle = () => {
    if (isIn) return tray.remove(item.code);
    const result = tray.add(item);
    if (result === "full") toast.error(`একসাথে সর্বোচ্চ ${toBanglaNumber(MAX_COMPARE)} জনের তুলনা — আগে কাউকে বাদ দিন।`);
    if (result === "mismatch") {
      const names = commonGroups(tray.list).map(COMPARE_KINDS[kind].groupName).join(" / ");
      toast(`শুধু একই ধরনের তুলনা হয় — তালিকায় এখন ${names}।`, { action: { label: "নতুন তালিকা", onClick: () => tray.startWith(item) } });
    }
    return undefined;
  };

  return (
    <button
      type="button"
      data-compare-toggle={item.code}
      aria-pressed={isIn}
      onClick={toggle}
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-3 text-sm font-semibold transition-colors md:min-h-9",
        isIn ? "border-primary bg-primary-soft text-primary" : "border-border bg-surface text-muted hover:text-foreground",
        className
      )}
    >
      {isIn ? <Check className="h-4 w-4" aria-hidden="true" /> : <GitCompareArrows className="h-4 w-4" aria-hidden="true" />}
      {isIn ? "তুলনায় আছে" : "তুলনায় যোগ"}
    </button>
  );
};

export default CompareButton;
