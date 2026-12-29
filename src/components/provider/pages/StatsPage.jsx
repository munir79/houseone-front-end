"use client";

import { useState } from "react";
import { Eye, MessageCircle, Phone, PhoneCall } from "lucide-react";
import DailyBars from "@/components/provider/DailyBars";
import { useProviderPortal } from "@/components/provider/ProviderPortal";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/ui/PageHeader";
import SegmentedControl from "@/components/ui/SegmentedControl";
import Skeleton from "@/components/ui/Skeleton";
import { portalNumber, textPicker } from "@/lib/portals/portalText";

// বোতামের নাম → কোন ঘর, কী একক
const VIEWS = {
  bn: { "পাতা দেখেছেন": ["views", "জন দেখেছেন"], "নম্বর দেখেছেন": ["reveals", "জন নম্বর দেখেছেন"] },
  en: { "Profile views": ["views", "views"], "Number views": ["reveals", "viewed your number"] },
};

const Tile = ({ icon: Icon, label, value, lang }) => (
  <Card className="flex min-w-0 flex-col gap-1">
    <span className="flex items-center gap-1.5 text-sm text-muted">
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      {label}
    </span>
    <span className="text-2xl font-bold">{portalNumber(lang, value)}</span>
  </Card>
);

// শেষ ৩০ দিনের হিসাব — কতজন দেখেছেন, কতজন যোগাযোগ করতে চেয়েছেন
const StatsPage = () => {
  const portal = useProviderPortal();
  const t = textPicker(portal.lang);
  const views = VIEWS[portal.lang] ?? VIEWS.bn;
  const { data, isLoading } = portal.useStats(undefined, { refetchOnMountOrArgChange: 60 });
  const [view, setView] = useState(() => Object.keys(views)[0]);
  const stats = data?.data;
  const [field, unit] = views[view];

  return (
    <>
      <PageHeader title={t("হিসাব", "Insights")} description={t("শেষ ৩০ দিন। একই ফোন একদিনে কয়েকবার দেখলেও ১ জন গোনা হয়।", "Last 30 days. The same phone viewing several times in a day counts once.")} />
      {isLoading || !stats ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <>
          <div data-stat-tiles className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Tile icon={Eye} label={t("পাতা দেখেছেন", "Profile views")} value={stats.totals.views} lang={portal.lang} />
            <Tile icon={PhoneCall} label={t("নম্বর দেখেছেন", "Number views")} value={stats.totals.reveals} lang={portal.lang} />
            <Tile icon={Phone} label={t("Call চেপেছেন", "Call taps")} value={stats.totals.calls} lang={portal.lang} />
            <Tile icon={MessageCircle} label={t("WhatsApp চেপেছেন", "WhatsApp taps")} value={stats.totals.whatsapps} lang={portal.lang} />
          </div>
          <Card className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold">{t("দিন ধরে", "By day")}</h2>
              <SegmentedControl options={Object.keys(views)} value={view} onChange={setView} label={t("কী দেখাবে", "Show")} />
            </div>
            <DailyBars days={stats.days} field={field} unit={unit} lang={portal.lang} />
          </Card>
          {stats.totals.views >= 20 && (
            <p className="rounded-xl bg-primary-soft px-4 py-3 text-sm text-primary">
              {t(`১০০ জন পাতা দেখলে ${portalNumber("bn", Math.round((stats.totals.reveals / stats.totals.views) * 100))} জন নম্বর দেখেছেন। ছবি আর ভালো রেটিং থাকলে এটা বাড়ে।`, `Out of every 100 profile views, ${Math.round((stats.totals.reveals / stats.totals.views) * 100)} people viewed your number. Photos and good ratings raise this.`)}
            </p>
          )}
        </>
      )}
    </>
  );
};

export default StatsPage;
