import { Lock } from "lucide-react";
import { cn } from "@/lib/cn";

// package এর বাইরের বাড়ি বা ফ্ল্যাট — দেখা যায়, তবে নতুন বিল বা ভাড়াটিয়া নয়
const OutsidePlanBadge = ({ className }) => (
  <span data-outside-plan className={cn("inline-flex items-center gap-1 rounded-full bg-warning-soft px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-warning-foreground", className)}>
    <Lock className="h-3 w-3" aria-hidden="true" />
    Outside your plan
  </span>
);

export default OutsidePlanBadge;
