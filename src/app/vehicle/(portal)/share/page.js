"use client";

import ProLock from "@/components/billing/ProLock";
import SharePage from "@/components/provider/pages/SharePage";

// গাড়িওয়ালার শেয়ার ও QR — Free package এ বন্ধ
const VehicleSharePage = () => (
  <ProLock feature="শেয়ার ও QR" description="নিজের পাতার link আর ভিজিটিং কার্ডে ছাপার QR — গ্রাহক সরাসরি আপনাকে খুঁজে পান।">
    <SharePage />
  </ProLock>
);

export default VehicleSharePage;
