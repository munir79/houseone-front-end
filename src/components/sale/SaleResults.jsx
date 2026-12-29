"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { MapPin, SearchX } from "lucide-react";
import SaleCard from "@/components/sale/SaleCard";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import LinkButton from "@/components/ui/LinkButton";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { fetchSales } from "@/lib/publicSale";
import { SALE_BEDS, SALE_SORTS } from "@/lib/saleOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

const selectClass = "min-h-10 rounded-xl border border-border bg-surface px-2 text-sm font-medium md:min-h-9";
const STORE_KEY = "grihox.saleResults";
// তালিকার শেষের এত আগে থেকেই পরের অংশ আনা শুরু — নামতে নামতে আটকায় না
const PRELOAD_MARGIN = "800px 0px";

// পোস্ট খুলে Back চাপলে আগের মতো — এই খোঁজার তালিকা আর কতটা নিচে ছিলেন, এই tab এ মনে থাকে
const noSubscribe = () => () => {};
const readRaw = () => {
  try {
    return sessionStorage.getItem(STORE_KEY);
  } catch {
    return null;
  }
};
const parseSaved = (raw, query) => {
  try {
    const saved = JSON.parse(raw);
    return saved?.query === query && Array.isArray(saved.items) ? saved : null;
  } catch {
    return null;
  }
};
const save = (value) => {
  try {
    sessionStorage.setItem(STORE_KEY, JSON.stringify(value));
  } catch {
    // জায়গা না থাকলে শুধু মনে থাকে না
  }
};

const LoadingCards = () =>
  [0, 1, 2].map((index) => (
    <li key={index} data-sale-loading className="flex flex-col overflow-hidden rounded-2xl border border-border bg-surface">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="flex flex-col gap-2 p-3.5">
        <Skeleton className="h-6 w-1/2" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    </li>
  ));

// ফলাফল — YouTube এর মতো: নিচে নামলে নিজে থেকে পরের অংশ (cursor দিয়ে); Google এর জন্য লুকানো "আরও" link
const SaleResults = ({ data, meta, query }) => {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();
  // Server এ কিছু মনে থাকে না — hydration এর পরে Browser এর মনে রাখা তালিকা
  const raw = useSyncExternalStore(noSubscribe, readRaw, () => null);
  const saved = useMemo(() => parseSaved(raw, query), [raw, query]);
  const [loaded, setLoaded] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(false);
  const sentinelRef = useRef(null);
  const restored = useRef(false);
  // Server এর প্রথম অংশের চেয়ে বেশি দেখা হয়ে থাকলে সেগুলো ফেরত
  const list = useMemo(() => loaded ?? (saved && saved.items.length > data.length ? saved : { items: data, next: meta.next }), [loaded, saved, data, meta.next]);

  const go = (changes) => {
    const next = new URLSearchParams(params.toString());
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    next.delete("after");
    const search = next.toString();
    startTransition(() => router.push(search ? `${pathname}?${search}` : pathname, { scroll: false }));
  };

  const loadMore = useCallback(async () => {
    if (isLoading || error || !list.next) return;
    setIsLoading(true);
    try {
      const next = new URLSearchParams(query);
      next.set("after", list.next);
      const page = await fetchSales(next.toString(), { fresh: true });
      const seen = new Set(list.items.map(({ code }) => code));
      const value = { items: [...list.items, ...page.data.filter(({ code }) => !seen.has(code))], next: page.meta.next };
      setLoaded(value);
      save({ query, ...value });
    } catch {
      setError(true);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, error, list, query]);

  // তালিকার শেষ চোখে আসার আগেই পরের অংশ
  useEffect(() => {
    const target = sentinelRef.current;
    if (!target || !list.next || error) return undefined;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && loadMore(), { rootMargin: PRELOAD_MARGIN });
    observer.observe(target);
    return () => observer.disconnect();
  }, [list.next, error, loadMore]);

  // Back এ ফিরলে — আগের তালিকা বসার পরে আগের জায়গায়
  useEffect(() => {
    if (restored.current || !saved || list !== saved || !saved.scrollY) return;
    restored.current = true;
    requestAnimationFrame(() => window.scrollTo(0, saved.scrollY));
  }, [saved, list]);

  // পোস্ট খোলার আগে — কতটা নিচে ছিলেন
  const rememberPlace = () => save({ query, items: list.items, next: list.next, scrollY: window.scrollY });

  const isNear = Boolean(params.get("lat"));
  const type = params.get("type");
  const isBuy = params.get("kind") === "buy";
  const hasFilters = [...new URLSearchParams(query).keys()].some((key) => key !== "kind");
  const total = meta.total;

  return (
    <div id="results" className="flex scroll-mt-20 flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <p data-sale-total className="mr-auto flex min-w-0 items-center gap-1.5 text-sm text-muted">
          {total !== null && total !== undefined && (
            <span className="font-semibold text-foreground">
              {toBanglaNumber(total)}
              {meta.isCapped && "+"}টি পোস্ট
            </span>
          )}
          {isNear && (
            <span className="inline-flex min-w-0 items-center gap-1">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {params.get("place") || "লোকেশন"} থেকে {toBanglaNumber(params.get("km") || 10)} কিমির মধ্যে, কাছেরটা আগে
              </span>
            </span>
          )}
        </p>
        {(!type || type === "flat") && (
          <select aria-label="রুম" data-sale-beds value={params.get("beds") || ""} onChange={(e) => go({ beds: e.target.value })} className={selectClass}>
            <option value="">যেকোনো রুম</option>
            {SALE_BEDS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        )}
        {!isNear && (
          <select aria-label="সাজানো" data-sale-sort value={params.get("sort") || "new"} onChange={(e) => go({ sort: e.target.value === "new" ? "" : e.target.value })} className={selectClass}>
            {SALE_SORTS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className={cn("transition-opacity", isPending && "pointer-events-none opacity-50")} aria-busy={isPending}>
        {list.items.length === 0 ? (
          <div className="rounded-2xl border border-border bg-surface">
            <EmptyState
              icon={SearchX}
              title="কিছু পাওয়া যায়নি"
              description={isNear ? "দূরত্ব একটু বাড়িয়ে দেখুন, বা অন্য এলাকায় খুঁজুন।" : "ফিল্টার একটু কমিয়ে দেখুন। নতুন পোস্ট প্রতিদিন আসে।"}
              action={
                hasFilters ? (
                  <LinkButton href={isBuy ? "/buy-sell?kind=buy" : "/buy-sell"} variant="outline">
                    সব পোস্ট দেখুন
                  </LinkButton>
                ) : null
              }
            />
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            <ul data-sale-results onClickCapture={rememberPlace} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {list.items.map((post, index) => (
                <li key={post.code} className="flex min-w-0 [&>a]:min-w-0 [&>a]:flex-1">
                  <SaleCard post={post} priority={index < 3} />
                </li>
              ))}
              {isLoading && <LoadingCards />}
            </ul>
            <div ref={sentinelRef} aria-hidden="true" />
            {list.next ? (
              <>
                {error && (
                  <div className="flex flex-col items-center gap-2">
                    <p className="text-sm text-danger">আরও পোস্ট আনা যায়নি।</p>
                    <Button variant="outline" data-sale-retry onClick={() => setError(false)}>
                      আবার চেষ্টা করুন
                    </Button>
                  </div>
                )}
                {/* Google আর Browser ছাড়া পড়ার জন্য — পরের অংশের link */}
                <Link href={`/buy-sell?${new URLSearchParams({ ...Object.fromEntries(new URLSearchParams(query)), after: list.next }).toString()}`} data-sale-more className="sr-only">
                  আরও পোস্ট
                </Link>
              </>
            ) : (
              <p data-sale-end className="text-center text-sm text-muted">
                সব পোস্ট দেখা হয়েছে
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SaleResults;
