"use client";

import { useMemo } from "react";
import { useGetPlanOutsideQuery } from "@/redux/features/billing/billingApi";

// কোন বাড়ি আর ফ্ল্যাট package এর বাইরে — Payment বন্ধ থাকলে কিছুই নয়
export const useOutsidePlan = () => {
  const { data } = useGetPlanOutsideQuery();
  return useMemo(() => {
    const places = new Set(data?.data?.places ?? []);
    const units = new Set(data?.data?.units ?? []);
    return {
      isPlaceOutside: (propertyId) => places.has(String(propertyId)),
      isUnitOutside: (unitId, propertyId) => units.has(String(unitId)) || places.has(String(propertyId)),
    };
  }, [data]);
};
