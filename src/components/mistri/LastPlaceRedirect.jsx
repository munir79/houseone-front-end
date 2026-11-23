"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { LAST_PLACE_KEY } from "@/components/mistri/MistriSearch";

// খালি পাতায় এলে — শেষবার যে এলাকায় খুঁজেছিলেন, সেখানকার কাছের মিস্ত্রি
const LastPlaceRedirect = () => {
  const router = useRouter();

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LAST_PLACE_KEY) ?? "null");
      if (!saved || !Number.isFinite(saved.lat) || !Number.isFinite(saved.lng)) return;
      router.replace(`/find-mistri?${new URLSearchParams({ lat: String(saved.lat), lng: String(saved.lng), place: String(saved.label ?? "").slice(0, 80) })}`);
    } catch {
      // মনে রাখা নেই — সারা দেশের তালিকাই থাকে
    }
  }, [router]);

  return null;
};

export default LastPlaceRedirect;
