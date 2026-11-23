"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// খালি পাতায় এলে — শেষবার যে এলাকায় খুঁজেছিলেন, সেখানকার কাছের তালিকা
// storageKey — কোন খোঁজার মনে রাখা জায়গা; path — "/find-mistri", "/find-vehicle"
const LastPlaceRedirect = ({ storageKey, path }) => {
  const router = useRouter();

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null");
      if (!saved || !Number.isFinite(saved.lat) || !Number.isFinite(saved.lng)) return;
      router.replace(`${path}?${new URLSearchParams({ lat: String(saved.lat), lng: String(saved.lng), place: String(saved.label ?? "").slice(0, 80), ...(saved.district ? { district: saved.district } : {}) })}`);
    } catch {
      // মনে রাখা নেই — সারা দেশের তালিকাই থাকে
    }
  }, [router, storageKey, path]);

  return null;
};

export default LastPlaceRedirect;
