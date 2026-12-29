import Link from "next/link";
import { ArrowLeft, GitCompareArrows } from "lucide-react";
import EngineerCompare from "@/components/engineer/EngineerCompare";
import EmptyState from "@/components/ui/EmptyState";
import LinkButton from "@/components/ui/LinkButton";
import { fetchEngineerCompare } from "@/lib/publicEngineer";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

// তুলনার পাতা Google এ নয় — প্রতিটা মানুষের নিজের বাছাই
export const metadata = { title: "ইঞ্জিনিয়ার ও নির্মাণ — তুলনা · Grihox", robots: { index: false } };

// login ছাড়া — link এ ?c=code1,code2 (শেয়ার করলে অন্যজনও একই তুলনা দেখেন)
export default async function EngineerComparePage({ searchParams }) {
  const { c = "" } = await searchParams;
  const result = typeof c === "string" && c ? await fetchEngineerCompare(c).catch(() => null) : { data: [] };
  const items = result?.data ?? [];

  return (
    <div data-compare-page className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-6 md:px-6">
      <Link href="/find-engineer#results" className="flex w-fit items-center gap-1 text-sm font-semibold text-primary hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        খোঁজায় ফিরুন
      </Link>
      <div>
        <h1 className="text-2xl font-bold">তুলনা {items.length > 1 ? `(${toBanglaNumber(items.length)} জন)` : ""}</h1>
        <p className="text-sm text-muted">প্রকল্প, মতামত, খরচ আর কাগজ পাশাপাশি — নম্বর নিতে নাম চেপে প্রোফাইলে যান।</p>
      </div>
      {!result ? (
        <EmptyState icon={GitCompareArrows} title="আনা যায়নি" description="একটু পরে আবার চেষ্টা করুন।" />
      ) : items.length < 2 ? (
        <EmptyState
          icon={GitCompareArrows}
          title="তুলনার জন্য অন্তত ২ জন লাগে"
          description="খোঁজার তালিকায় কার্ডের নিচে “তুলনায় যোগ” চাপুন — একই ধরনের সর্বোচ্চ ৫ জন।"
          action={
            <LinkButton href="/find-engineer#results" size="sm">
              খুঁজুন
            </LinkButton>
          }
        />
      ) : (
        <EngineerCompare items={items} />
      )}
    </div>
  );
}
