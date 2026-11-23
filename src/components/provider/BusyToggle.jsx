"use client";

import { toast } from "sonner";
import { cn } from "@/lib/cn";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { useProviderPortal } from "@/components/provider/ProviderPortal";

const Knob = ({ isBusy, small }) => (
  <span className={cn("relative shrink-0 rounded-full transition-colors", small ? "h-5 w-9" : "h-8 w-14", isBusy ? "bg-border" : "bg-success")} aria-hidden="true">
    <span className={cn("absolute rounded-full bg-white shadow transition-all", small ? "top-0.5 h-4 w-4" : "top-1 h-6 w-6", isBusy ? (small ? "left-0.5" : "left-1") : small ? "left-4.5" : "left-7")} />
  </span>
);

// এখন কাজ নিচ্ছি / ব্যস্ত — header এ ছোট, ড্যাশবোর্ডে বড়; যেকোনো পাতা থেকে এক চাপে
const BusyToggle = ({ isBusy, compact = false }) => {
  const portal = useProviderPortal();
  const [setBusy, { isLoading }] = portal.useSetBusy();

  const handleClick = async () => {
    try {
      await setBusy(!isBusy).unwrap();
      toast.success(isBusy ? "এখন কাজ নিচ্ছেন — খোঁজায় উপরে দেখাবে" : "এখন ব্যস্ত — খোঁজায় নিচে দেখাবে");
    } catch (err) {
      toast.error(getErrorMessage(err, "বদলানো যায়নি।"));
    }
  };

  if (compact) {
    return (
      <button
        type="button"
        role="switch"
        aria-checked={!isBusy}
        data-busy-quick={isBusy ? "busy" : "free"}
        onClick={handleClick}
        disabled={isLoading}
        className={cn(
          "flex min-h-10 items-center gap-2 rounded-full border px-2.5 text-xs font-semibold transition-colors disabled:opacity-70 sm:text-sm",
          isBusy ? "border-warning/40 bg-warning-soft text-warning-foreground" : "border-success/40 bg-success-soft text-success-foreground"
        )}
      >
        <Knob isBusy={isBusy} small />
        <span className="whitespace-nowrap">{isBusy ? "ব্যস্ত" : "কাজ নিচ্ছি"}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      data-busy-switch={isBusy ? "busy" : "free"}
      onClick={handleClick}
      disabled={isLoading}
      className={cn("flex w-full items-center justify-between gap-4 rounded-2xl border-2 p-4 text-left transition-colors disabled:opacity-70", isBusy ? "border-warning bg-warning-soft" : "border-success bg-success-soft")}
    >
      <span className="min-w-0">
        <span className={cn("block text-lg font-bold", isBusy ? "text-warning-foreground" : "text-success-foreground")}>{isBusy ? "এখন ব্যস্ত" : "এখন কাজ নিচ্ছি"}</span>
        <span className="block text-sm text-muted">{isBusy ? "খোঁজায় নিচে \"এখন ব্যস্ত\" লেখা দেখাবে। চাপলে আবার কাজ নেবেন।" : "খোঁজায় উপরে দেখাচ্ছে। ব্যস্ত হলে চাপুন।"}</span>
      </span>
      <Knob isBusy={isBusy} />
    </button>
  );
};

export default BusyToggle;
