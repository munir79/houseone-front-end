"use client";

import { useEffect, useRef, useState } from "react";
import { MapPin, SearchX } from "lucide-react";
import EngineerCard from "@/components/engineer/EngineerCard";
import MistriCard from "@/components/mistri/MistriCard";
import VehicleCard from "@/components/vehicle/VehicleCard";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { PROVIDER_PUBLIC_APIS } from "@/lib/providerPublicApis";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

// ২০০ জনের পরে — আরও না এনে খুঁজতে বলা
const MAX_PAGES = 10;
// নিজে নিজে শুধু প্রথম ২ পাতা (৪০ জন) — তারপর বোতাম, নইলে নিচের প্রশ্ন-উত্তর আর যোগ দেওয়া পর্যন্ত পৌঁছানো যায় না
const AUTO_PAGES = 2;

// কোন খোঁজার কার্ড আর লেখা
const KINDS = {
  mistri: { Card: ({ row }) => <MistriCard mistri={row} />, ranked: "সারা দেশ — কাজ নিচ্ছেন, যাচাই করা আর ভালো রেটিং আগে", hint: "উপরে আপনার এলাকা দিন — কাছের মিস্ত্রিরা আগে দেখাবে।", empty: "অন্য কাজ বেছে দেখুন। নতুন মিস্ত্রি প্রতিদিন যোগ দিচ্ছেন।", tooMany: "অনেক মিস্ত্রি — কাজ আর এলাকা বেছে খুঁজলে ঠিকজন দ্রুত পাবেন।" },
  engineer: { Card: ({ row }) => <EngineerCard engineer={row} />, ranked: "যাচাই করা, বেশি প্রকল্প আর ভালো রেটিং আগে", hint: "", empty: "অন্য জেলা বা কাজের ধরন দিয়ে দেখুন। নতুনরা প্রতিদিন যোগ দিচ্ছেন।", tooMany: "অনেকজন — জেলা আর কাজের ধরন বেছে খুঁজলে ঠিকজন দ্রুত পাবেন।" },
  vehicle: { Card: ({ row }) => <VehicleCard owner={row} />, ranked: "সারা দেশ — খালি আছেন, যাচাই করা আর ভালো রেটিং আগে", hint: "উপরে কোথা থেকে মাল তুলবেন দিন — কাছের গাড়িওয়ালারা আগে দেখাবে।", empty: "অন্য গাড়ির ধরন বেছে দেখুন, বা শিফটিং বুক করে দাম নিন।", tooMany: "অনেক গাড়িওয়ালা — এলাকা আর গাড়ির ধরন বেছে খুঁজলে ঠিকজন দ্রুত পাবেন।" },
};

// খোঁজার ফল — প্রথম ২০ জন Server থেকে; নিচে পৌঁছালে পরের ২০ জন নিজে আসে (একবার), তারপর বোতাম
// kind — "mistri" বা "vehicle"
const ProviderResults = ({ kind = "mistri", initial, query, isNearby }) => {
  const { Card, ranked, hint, empty, tooMany } = KINDS[kind];
  const [items, setItems] = useState(initial.data);
  const [next, setNext] = useState(initial.nextCursor);
  const [pages, setPages] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(false);
  const endRef = useRef(null);
  const canLoad = Boolean(next) && pages < MAX_PAGES;

  const loadMore = async () => {
    if (isLoading || !canLoad) return;
    setIsLoading(true);
    setError(false);
    try {
      const page = await PROVIDER_PUBLIC_APIS[kind].fetchList(`${query ? `${query}&` : ""}cursor=${encodeURIComponent(next)}`, { fresh: true });
      setItems((prev) => [...prev, ...page.data.filter((row) => !prev.some((item) => item.code === row.code))]);
      setNext(page.nextCursor);
      setPages((count) => count + 1);
    } catch {
      setError(true);
    } finally {
      setIsLoading(false);
    }
  };

  // তালিকার শেষ চোখে পড়ার একটু আগেই পরের পাতা — ভুল হলে নিজে আর চেষ্টা নয়, বোতাম চাপতে হয়
  const loadRef = useRef(loadMore);
  useEffect(() => {
    loadRef.current = loadMore;
  });
  useEffect(() => {
    const end = endRef.current;
    if (!end || !canLoad || error || pages >= AUTO_PAGES) return undefined;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && loadRef.current(), { rootMargin: "400px" });
    observer.observe(end);
    return () => observer.disconnect();
  }, [canLoad, error, items.length, pages]);

  if (items.length === 0) {
    return (
      <EmptyState
        icon={SearchX}
        title={isNearby ? "এই এলাকায় এখনো কেউ নেই" : "এখনো কেউ নেই"}
        description={isNearby ? "অন্য কাজ বা কাছের অন্য এলাকা দিয়ে খুঁজে দেখুন, বা এলাকা মুছে সারা দেশে দেখুন।" : empty}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p data-results-summary className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
        <span className="font-semibold text-foreground">{next ? "২০+ জন" : `${toBanglaNumber(items.length)} জন`}</span>
        <span>· {isNearby ? "কাছের আগে" : ranked}</span>
      </p>
      {!isNearby && hint && (
        <p data-nearby-hint className="flex items-center gap-2 rounded-xl bg-primary-soft px-3 py-2.5 text-sm text-primary">
          <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
          {hint}
        </p>
      )}
      <div data-mistri-results className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((row) => (
          <Card key={row.code} row={row} />
        ))}
      </div>
      <div ref={endRef} aria-hidden="true" />
      {canLoad && (
        <Button variant="outline" className="self-center" isLoading={isLoading} onClick={loadMore} data-load-more>
          আরও দেখুন
        </Button>
      )}
      {next && pages >= MAX_PAGES && <p className="text-center text-sm text-muted">{tooMany}</p>}
      {error && <p className="text-center text-sm text-danger">আনা যায়নি — আবার চাপুন।</p>}
    </div>
  );
};

export default ProviderResults;
