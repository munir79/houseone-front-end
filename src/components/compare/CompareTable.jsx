"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Share2, X } from "lucide-react";
import { toast } from "sonner";
import { MistriAvatar } from "@/components/mistri/MistriCard";
import { cn } from "@/lib/cn";
import { useCompareTray } from "@/lib/compareTray";

// ============================================================
// তুলনার table — প্রতিটা সারি একটা বিষয়, প্রতিটা কলাম একজন
// row — { key, label, show(item) → লেখা/node, text?(item) → পার্থক্য মেলানোর লেখা, score?(item) → বড় ভালো }
// সারিতে সবার মান এক না হলে সেরা ঘর সবুজ; "শুধু পার্থক্য" চাপলে একই মানের সারি লুকায়
// phone এ প্রথম কলাম আটকে থাকে, শুধু table পাশে সরে
// ============================================================
const bestOf = (row, items) => {
  if (!row.score || items.length < 2) return new Set();
  const scores = items.map((item) => row.score(item) ?? null);
  const valid = scores.filter((score) => score !== null);
  if (valid.length === 0) return new Set();
  const top = Math.max(...valid);
  if (valid.length === scores.length && valid.every((score) => score === top)) return new Set();
  return new Set(items.filter((_, index) => scores[index] === top).map(({ code }) => code));
};

const textOf = (row, item) => (row.text ? row.text(item) : String(row.show(item) ?? ""));

const CompareTable = ({ kind, items, rows, hrefOf, subtitleOf }) => {
  const [onlyDiff, setOnlyDiff] = useState(false);
  const tray = useCompareTray(kind);
  const router = useRouter();
  const pathname = usePathname();
  const shownRows = onlyDiff ? rows.filter((row) => new Set(items.map((item) => textOf(row, item))).size > 1) : rows;

  // বাদ দিলে link আর এই browser এর তালিকা দুটোই বদলায়
  const drop = (code) => {
    tray.remove(code);
    const rest = items.filter((item) => item.code !== code).map((item) => item.code);
    router.replace(`${pathname}?c=${rest.join(",")}`, { scroll: false });
  };

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: document.title, url });
      else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copy হয়েছে — যাঁকে খুশি পাঠান।");
      }
    } catch {
      // শেয়ার বন্ধ করলে কিছু নয়
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium md:min-h-9">
          <input type="checkbox" data-compare-diff checked={onlyDiff} onChange={(e) => setOnlyDiff(e.target.checked)} className="h-4 w-4 accent-primary" />
          শুধু পার্থক্য দেখান
        </label>
        <button type="button" onClick={share} data-compare-share className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-border bg-surface px-3 text-sm font-semibold md:min-h-9">
          <Share2 className="h-4 w-4" aria-hidden="true" />
          শেয়ার
        </button>
      </div>

      <div data-compare-scroll className="overflow-x-auto rounded-2xl border border-border bg-surface">
        <table data-compare-table className="w-full border-separate border-spacing-0 text-sm">
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 z-20 w-28 min-w-28 border-b border-border bg-surface p-3 text-left align-bottom text-xs font-semibold text-muted sm:w-40 sm:min-w-40">
                <span className="sr-only">বিষয়</span>
              </th>
              {items.map((item) => (
                <th key={item.code} scope="col" data-compare-col={item.code} className="min-w-40 border-b border-l border-border p-3 text-left align-top font-normal">
                  <div className="flex items-start justify-between gap-2">
                    <MistriAvatar photo={item.photo} name={item.name} size="h-12 w-12 text-base" />
                    {items.length > 2 && (
                      <button type="button" onClick={() => drop(item.code)} aria-label={`${item.name} বাদ`} className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-background hover:text-foreground">
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                  <Link href={hrefOf(item)} className="mt-2 block font-bold wrap-break-word text-foreground hover:text-primary hover:underline">
                    {item.name}
                  </Link>
                  {subtitleOf && <p className="text-xs text-muted">{subtitleOf(item)}</p>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shownRows.map((row) => {
              const best = bestOf(row, items);
              return (
                <tr key={row.key} data-compare-row={row.key}>
                  <th scope="row" className="sticky left-0 z-10 border-b border-border bg-surface p-3 text-left align-top text-xs font-semibold text-muted">
                    {row.label}
                  </th>
                  {items.map((item) => (
                    <td key={item.code} data-best={best.has(item.code) || undefined} className={cn("border-b border-l border-border p-3 align-top wrap-break-word", best.has(item.code) && "bg-success-soft font-semibold text-success-foreground")}>
                      {row.show(item)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {onlyDiff && shownRows.length === 0 && <p className="text-center text-sm text-muted">সব বিষয়ে সবাই একই রকম।</p>}
      <p className="text-xs text-muted">সবুজ ঘর — সেই বিষয়ে সবচেয়ে ভালো। খরচ কম-বেশি ভালো-মন্দ নয়, তাই খরচে রং নেই।</p>
    </div>
  );
};

export default CompareTable;
