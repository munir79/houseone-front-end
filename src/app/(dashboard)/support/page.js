"use client";

import { Suspense } from "react";
import SupportCenter from "@/components/support/SupportCenter";
import { useWorkspace } from "@/hooks/useWorkspace";

// বাড়িওয়ালার সাহায্য — এখন যে দিকে আছেন (বাড়ি বা মার্কেট) তার প্রশ্ন-উত্তর
const OwnerSupport = () => {
  const { world } = useWorkspace();
  return <SupportCenter lang="en" helpKey={world === "market" ? "market" : "house"} />;
};

export default function SupportPage() {
  return (
    <Suspense>
      <OwnerSupport />
    </Suspense>
  );
}
