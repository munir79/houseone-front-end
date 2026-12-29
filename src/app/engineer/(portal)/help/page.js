"use client";

import { Suspense } from "react";
import SupportCenter from "@/components/support/SupportCenter";

// সাহায্য — প্রশ্ন-উত্তর খোঁজা, WhatsApp, সমস্যা জানানো আর উত্তর দেখা
export default function HelpPage() {
  return (
    <Suspense>
      <SupportCenter lang="en" helpKey="engineer" />
    </Suspense>
  );
}
