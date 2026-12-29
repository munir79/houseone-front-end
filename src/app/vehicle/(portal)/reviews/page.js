"use client";

import { Suspense } from "react";
import ProLock from "@/components/billing/ProLock";
import ReviewsPage from "@/components/provider/pages/ReviewsPage";

// গাড়িওয়ালার রেটিং — Free package এ বন্ধ (public রেটিং আগের মতো)
const VehicleReviewsPage = () => (
  <ProLock feature="রেটিং ও রিভিউ" description="সব রিভিউ পড়ুন, গ্রাহককে উত্তর দিন, ভুয়া রিভিউ জানান।">
    <Suspense>
      <ReviewsPage />
    </Suspense>
  </ProLock>
);

export default VehicleReviewsPage;
