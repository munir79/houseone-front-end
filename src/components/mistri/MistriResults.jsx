"use client";

import { useState } from "react";
import { Loader2, SearchX } from "lucide-react";
import MistriCard from "@/components/mistri/MistriCard";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { fetchMistris } from "@/lib/publicMistri";

// খোঁজার ফল — প্রথম ২০ জন Server থেকে; "আরও দেখুন" এ পরের ২০ জন নিচে জোড়ে
const MistriResults = ({ initial, query }) => {
  const [items, setItems] = useState(initial.data);
  const [next, setNext] = useState(initial.nextCursor);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(false);

  const loadMore = async () => {
    setIsLoading(true);
    setError(false);
    try {
      const page = await fetchMistris(`${query}&cursor=${encodeURIComponent(next)}`, { fresh: true });
      setItems((prev) => [...prev, ...page.data]);
      setNext(page.nextCursor);
    } catch {
      setError(true);
    } finally {
      setIsLoading(false);
    }
  };

  if (items.length === 0) {
    return <EmptyState icon={SearchX} title="এই এলাকায় এখনো কেউ নেই" description="অন্য কাজ বা কাছের অন্য এলাকা দিয়ে খুঁজে দেখুন। নতুন মিস্ত্রি প্রতিদিন যোগ দিচ্ছেন।" />;
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted">{next ? "২০+ জন" : `${items.length.toLocaleString("bn-BD")} জন`} · কাছের আগে</p>
      <div data-mistri-results className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((mistri) => (
          <MistriCard key={mistri.code} mistri={mistri} />
        ))}
      </div>
      {next && (
        <Button variant="outline" className="self-center" isLoading={isLoading} onClick={loadMore}>
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
          আরও দেখুন
        </Button>
      )}
      {error && <p className="text-center text-sm text-danger">আনা যায়নি — আবার চাপুন।</p>}
    </div>
  );
};

export default MistriResults;
