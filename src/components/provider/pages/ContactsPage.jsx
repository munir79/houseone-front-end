"use client";

import { MessageCircle, Phone, PhoneCall } from "lucide-react";
import { dayLabel } from "@/components/provider/DailyBars";
import { useProviderPortal } from "@/components/provider/ProviderPortal";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import { portalNumber, textPicker } from "@/lib/portals/portalText";

// কবে কতজন নম্বর দেখেছেন — গ্রাহক login ছাড়া আসেন, তাই নাম বা নম্বর নেই
const ContactsPage = () => {
  const portal = useProviderPortal();
  const t = textPicker(portal.lang);
  const number = (value) => portalNumber(portal.lang, value);
  const { data, isLoading } = portal.useStats(undefined, { refetchOnMountOrArgChange: 60 });
  const stats = data?.data;
  const days = (stats?.days ?? []).filter((row) => row.reveals > 0).reverse();

  return (
    <>
      <PageHeader title={t("কে নম্বর নিয়েছেন", "Who Viewed My Number")} description={t("শেষ ৩০ দিনে কবে কতজন আপনার নম্বর দেখে Call বা WhatsApp চেপেছেন।", "How many people saw your number and tapped Call or WhatsApp each day in the last 30 days.")} />
      {isLoading || !stats ? (
        <Skeleton className="h-48 w-full" />
      ) : days.length === 0 ? (
        <EmptyState icon={PhoneCall} title={t("এখনো কেউ নম্বর দেখেননি", "Nobody has viewed your number yet")} description={t("আপনার link আর QR শেয়ার করুন, কাজের ছবি দিন — তাহলে বেশি মানুষ খুঁজে পাবেন।", "Share your link and QR code and add photos of your work — more people will find you.")} />
      ) : (
        <Card flush className="overflow-hidden">
          <table data-contacts-table className="w-full text-sm">
            <thead className="bg-background text-left text-xs text-muted">
              <tr>
                <th className="px-4 py-2.5 font-semibold">{t("দিন", "Day")}</th>
                <th className="px-2 py-2.5 text-right font-semibold">{t("মোট", "Total")}</th>
                <th className="px-2 py-2.5 text-right font-semibold">
                  <Phone className="ml-auto h-4 w-4" aria-label="Call" />
                </th>
                <th className="px-4 py-2.5 text-right font-semibold">
                  <MessageCircle className="ml-auto h-4 w-4" aria-label="WhatsApp" />
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {days.map((row) => (
                <tr key={row.day}>
                  <td className="px-4 py-3 font-medium">{dayLabel(row.day, portal.lang)}</td>
                  <td className="px-2 py-3 text-right font-semibold">{number(row.reveals)}{t(" জন", "")}</td>
                  <td className="px-2 py-3 text-right text-muted">{number(row.calls)}</td>
                  <td className="px-4 py-3 text-right text-muted">{number(row.whatsapps)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </>
  );
};

export default ContactsPage;
