"use client";

import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/cn";

// খোঁজার ঘর — লেখা থামার একটু পরে onSearch, প্রতিটা অক্ষরে নয়
// initialValue — আগে থেকে বসানো খোঁজা (যেমন একই নম্বরের গ্রাহক দেখাতে)
const SearchBox = ({ placeholder, onSearch, className, label = "খুঁজুন", initialValue = "", ...props }) => {
  const [typed, setTyped] = useState(initialValue);
  const sent = useRef(initialValue.trim());
  const onSearchRef = useRef(onSearch);

  useEffect(() => {
    onSearchRef.current = onSearch;
  }, [onSearch]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const q = typed.trim();
      if (q === sent.current) return;
      sent.current = q;
      onSearchRef.current(q);
    }, 400);
    return () => clearTimeout(timer);
  }, [typed]);

  return (
    <label className={cn("flex min-h-11 items-center gap-2 rounded-md border border-input bg-surface px-3 shadow-input transition-[border-color,box-shadow] hover:border-primary/40 focus-within:border-primary focus-within:ring-3 focus-within:ring-primary/15 md:min-h-10", className)}>
      <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
      <input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={placeholder} aria-label={label} className="min-w-0 flex-1 bg-transparent text-sm outline-none" {...props} />
      {typed && (
        <button type="button" onClick={() => setTyped("")} aria-label="খোঁজা মুছুন" className="text-muted hover:text-foreground">
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </label>
  );
};

export default SearchBox;
