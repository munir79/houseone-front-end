"use client";

import { useParams } from "next/navigation";
import { useGetSamityQuery } from "@/redux/features/samity/samityApi";

// সমিতির পাতা — কোন সমিতি, আমার পদ, কোন কাজের অনুমতি আছে
export const useSamity = () => {
  const { id } = useParams();
  const { data, error, isLoading } = useGetSamityQuery(id, { skip: !id });
  const samity = data?.data ?? null;
  const permissions = new Set(samity?.me?.permissions ?? []);
  return { id, samity, error, isLoading, can: (permission) => permissions.has(permission) };
};
