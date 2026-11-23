"use client";

import { useState } from "react";
import { Eye, MessageCircle, Phone, PhoneCall } from "lucide-react";
import DailyBars from "@/components/provider/DailyBars";
import { useProviderPortal } from "@/components/provider/ProviderPortal";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/ui/PageHeader";
import SegmentedControl from "@/components/ui/SegmentedControl";
import Skeleton from "@/components/ui/Skeleton";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

const VIEWS = { "পাতা দেখেছেন": ["views", "জন দেখেছেন"], "নম্বর দেখেছেন": ["reveals", "জন নম্বর দেখেছেন"] };

const Tile = ({ icon: Icon, label, value }) => (
  <Card className="flex min-w-0 flex-col gap-1">
    <span className="flex items-center gap-1.5 text-sm text-muted">
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      {label}
    </span>
    <span className="text-2xl font-bold">{toBanglaNumber(value)}</span>
  </Card>
);

// শেষ ৩০ দিনের হিসাব — কতজন দেখেছেন, কতজন যোগাযোগ করতে চেয়েছেন
const StatsPage = () => {
  const portal = useProviderPortal();
  const { data, isLoading } = portal.useStats(undefined, { refetchOnMountOrArgChange: 60 });
  const [view, setView] = useState("পাতা দেখেছেন");
  const stats = data?.data;
  const [field, unit] = VIEWS[view];

  return (
    <>
      <PageHeader title="হিসাব" description="শেষ ৩০ দিন। একই ফোন একদিনে কয়েকবার দেখলেও ১ জন গোনা হয়।" />
      {isLoading || !stats ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <>
          <div data-stat-tiles className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Tile icon={Eye} label="পাতা দেখেছেন" value={stats.totals.views} />
            <Tile icon={PhoneCall} label="নম্বর দেখেছেন" value={stats.totals.reveals} />
            <Tile icon={Phone} label="Call চেপেছেন" value={stats.totals.calls} />
            <Tile icon={MessageCircle} label="WhatsApp চেপেছেন" value={stats.totals.whatsapps} />
          </div>
          <Card className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold">দিন ধরে</h2>
              <SegmentedControl options={Object.keys(VIEWS)} value={view} onChange={setView} label="কী দেখাবে" />
            </div>
            <DailyBars days={stats.days} field={field} unit={unit} />
          </Card>
          {stats.totals.views >= 20 && (
            <p className="rounded-xl bg-primary-soft px-4 py-3 text-sm text-primary">
              ১০০ জন পাতা দেখলে {toBanglaNumber(Math.round((stats.totals.reveals / stats.totals.views) * 100))} জন নম্বর দেখেছেন। ছবি আর ভালো রেটিং থাকলে এটা বাড়ে।
            </p>
          )}
        </>
      )}
    </>
  );
};

export default StatsPage;
