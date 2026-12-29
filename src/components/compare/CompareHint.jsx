"use client";

import Link from "next/link";
import { GitCompareArrows } from "lucide-react";
import { COMPARE_KINDS } from "@/lib/compareKinds";
import { MAX_COMPARE, useCompareTray } from "@/lib/compareTray";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

const BUTTON = "inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-sm font-semibold";

// তালিকার উপরে "তুলনা" — ২ জন বাছা হলে সরাসরি তুলনায়; নইলে চাপলে নিচে CompareHelp খোলে (isOpen বাইরে থেকে)
const CompareHint = ({ kind, isOpen, onToggle }) => {
  const { list } = useCompareTray(kind);
  const count = list.length;

  if (count > 1) {
    return (
      <Link href={`${COMPARE_KINDS[kind].path}?c=${list.map(({ code }) => code).join(",")}`} data-compare-hint className={`${BUTTON} border-primary bg-primary text-primary-foreground hover:bg-primary-hover`}>
        <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
        তুলনা দেখুন ({toBanglaNumber(count)})
      </Link>
    );
  }

  return (
    <button type="button" data-compare-hint aria-expanded={isOpen} onClick={onToggle} className={`${BUTTON} border-primary/40 bg-primary-soft text-primary hover:border-primary`}>
      <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
      তুলনা করুন{count ? ` (${toBanglaNumber(count)}/${toBanglaNumber(MAX_COMPARE)})` : ""}
    </button>
  );
};

// কীভাবে তুলনা করবেন — উপরের সারির নিচে পুরো চওড়ায়
export const CompareHelp = ({ who = "জন" }) => (
  <p data-compare-help className="rounded-xl bg-primary-soft px-3 py-2.5 text-sm text-primary">
    যাঁদের পাশাপাশি দেখতে চান, তাঁদের কার্ডের নিচে <b>“তুলনায় যোগ”</b> চাপুন — একই ধরনের ২ থেকে {toBanglaNumber(MAX_COMPARE)} {who}। তারপর নিচের <b>“তুলনা”</b> বোতামে রেটিং, প্রকল্প, খরচ আর কাগজ এক টেবিলে দেখবেন।
  </p>
);

export default CompareHint;
