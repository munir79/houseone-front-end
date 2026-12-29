"use client";

import Link from "next/link";
import { GitCompareArrows, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { COMPARE_KINDS } from "@/lib/compareKinds";
import { MistriAvatar } from "@/components/mistri/MistriCard";
import { MAX_COMPARE, useCompareTray } from "@/lib/compareTray";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

// নিচে ভাসমান তালিকা — কে কে বাছা হয়েছে; ২ জন হলে তুলনা খোলে
// raised — phone এ নিচের যোগাযোগের bar এর উপরে
const CompareTray = ({ kind, raised = false }) => {
  const { list, remove, clear } = useCompareTray(kind);
  if (list.length === 0) return null;
  const href = `${COMPARE_KINDS[kind].path}?c=${list.map(({ code }) => code).join(",")}`;

  return (
    <>
      {/* তালিকার শেষ কার্ড যেন ঢেকে না যায় */}
      {!raised && <div aria-hidden="true" className="h-20" />}
      <div data-compare-tray className={cn("fixed inset-x-0 z-40 border-t border-border bg-surface/95 px-4 py-2.5 shadow-lg backdrop-blur-md", raised ? "bottom-[calc(4.5rem+env(safe-area-inset-bottom))] md:bottom-0" : "bottom-0 pb-[calc(0.625rem+env(safe-area-inset-bottom))]")}>
        <div className="mx-auto flex max-w-6xl items-center gap-3">
          <ul className="flex min-w-0 flex-1 items-center gap-3 overflow-x-auto pt-2 pr-2 pb-0.5">
            {list.map((item) => (
              <li key={item.code} className="relative shrink-0">
                <MistriAvatar photo={item.photo} name={item.name} size="h-10 w-10 text-sm" />
                <button type="button" onClick={() => remove(item.code)} aria-label={`${item.name} বাদ`} className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-foreground text-background">
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </li>
            ))}
            <li className="hidden pl-1 text-xs text-muted sm:block">
              {toBanglaNumber(list.length)}/{toBanglaNumber(MAX_COMPARE)} জন
            </li>
          </ul>
          <button type="button" onClick={clear} className="min-h-11 shrink-0 px-2 text-sm text-muted hover:text-foreground md:min-h-9">
            মুছুন
          </button>
          {list.length > 1 ? (
            <Link href={href} data-compare-open className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover md:min-h-10">
              <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
              তুলনা ({toBanglaNumber(list.length)})
            </Link>
          ) : (
            <span className="shrink-0 text-xs text-muted">আরেকজন বাছুন</span>
          )}
        </div>
      </div>
    </>
  );
};

export default CompareTray;
