"use client";

import { Suspense } from "react";
import FeedbackRequests from "@/components/engineer/FeedbackRequests";
import ProLock from "@/components/billing/ProLock";
import ReviewsPage from "@/components/provider/pages/ReviewsPage";

// ইঞ্জিনিয়ারের রেটিং — Reviews · Requests (গ্রাহকের মতামত চাওয়ার হিসাব)
const TABS = [{ value: "requests", label: "Requests", content: <FeedbackRequests /> }];

const EngineerReviewsPage = () => (
  <ProLock feature="Ratings & Reviews" description="Read every review, reply to clients and ask past clients for verified feedback.">
    <Suspense>
      <ReviewsPage extraTabs={TABS} />
    </Suspense>
  </ProLock>
);

export default EngineerReviewsPage;
