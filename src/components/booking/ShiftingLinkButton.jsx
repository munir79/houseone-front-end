"use client";

import { Truck } from "lucide-react";
import { DISTRICTS } from "@/lib/districts";
import { whatsappLink } from "@/lib/mistriOptions";
import { useGetPropertyQuery } from "@/redux/features/property/propertyApi";

const DAY_MS = 24 * 60 * 60 * 1000;
// বুকিং এ নেওয়া যায় এমন দিন — আগামীকাল থেকে ৩০ দিনের মধ্যে, নইলে তারিখ বাদ
const bookableDay = (date) => {
  const day = new Date(new Date(date).getTime() + 6 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const today = new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const gap = (new Date(`${day}T00:00:00Z`) - new Date(`${today}T00:00:00Z`)) / DAY_MS;
  return gap >= 1 && gap <= 30 ? day : "";
};

// ভাড়াটিয়া বাসা ছাড়ছেন — বাড়িওয়ালা WhatsApp এ শিফটিং বুকিংয়ের link পাঠান; বাসা আর তারিখ আগে থেকে বসানো
const ShiftingLinkButton = ({ tenancy }) => {
  const { data } = useGetPropertyQuery(tenancy.property, { skip: !tenancy.property });
  const property = data?.data;
  const coordinates = property?.location?.coordinates;
  if (!tenancy.tenantPhone || !coordinates) return null;

  const district = DISTRICTS.find(({ en }) => en.toLowerCase() === String(property.city ?? "").toLowerCase())?.en ?? "";
  const area = property.location.locality || property.area || property.name;
  const params = new URLSearchParams({ from_lat: String(coordinates[1]), from_lng: String(coordinates[0]), from_area: area, kind: "house", ...(district ? { from_district: district } : {}) });
  const day = bookableDay(tenancy.notice.leavingDate);
  if (day) params.set("day", day);
  const link = `${window.location.origin}/booking/new?${params}`;
  const text = `আসসালামু আলাইকুম ${tenancy.tenantName}, বাসা বদলের গাড়ি লাগলে এখানে একবার লিখুন — কাছের কয়েকজন গাড়িওয়ালা দাম পাঠাবেন, কোনো কমিশন নেই:\n${link}`;

  return (
    <a href={whatsappLink(tenancy.tenantPhone, text)} target="_blank" rel="noreferrer" data-shifting-link className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-warning/40 bg-surface px-3 text-sm font-semibold text-foreground hover:bg-background">
      <Truck className="h-4 w-4 text-primary" aria-hidden="true" />
      ভাড়াটিয়াকে বাসা বদলের গাড়ির link পাঠান
    </a>
  );
};

export default ShiftingLinkButton;
