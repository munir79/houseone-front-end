"use client";

import { MessageCircle, Phone, PhoneCall } from "lucide-react";
import { dayLabel } from "@/components/provider/DailyBars";
import { useProviderPortal } from "@/components/provider/ProviderPortal";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

// কবে কতজন নম্বর দেখেছেন — গ্রাহক login ছাড়া আসেন, তাই নাম বা নম্বর নেই
const ContactsPage = () => {
  const portal = useProviderPortal();
  const { data, isLoading } = portal.useStats(undefined, { refetchOnMountOrArgChange: 60 });
  const stats = data?.data;
  const days = (stats?.days ?? []).filter((row) => row.reveals > 0).reverse();

  return (
    <>
      <PageHeader title="গ্রাহকের যোগাযোগ" description="শেষ ৩০ দিনে কবে কতজন আপনার নম্বর দেখে Call বা WhatsApp চেপেছেন।" />
      {isLoading || !stats ? (
        <Skeleton className="h-48 w-full" />
      ) : days.length === 0 ? (
        <EmptyState icon={PhoneCall} title="এখনো কেউ নম্বর দেখেননি" description="আপনার link আর QR শেয়ার করুন, কাজের ছবি দিন — তাহলে বেশি মানুষ খুঁজে পাবেন।" />
      ) : (
        <Card flush className="overflow-hidden">
          <table data-contacts-table className="w-full text-sm">
            <thead className="bg-background text-left text-xs text-muted">
              <tr>
                <th className="px-4 py-2.5 font-semibold">দিন</th>
                <th className="px-2 py-2.5 text-right font-semibold">মোট</th>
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
                  <td className="px-4 py-3 font-medium">{dayLabel(row.day)}</td>
                  <td className="px-2 py-3 text-right font-semibold">{toBanglaNumber(row.reveals)} জন</td>
                  <td className="px-2 py-3 text-right text-muted">{toBanglaNumber(row.calls)}</td>
                  <td className="px-4 py-3 text-right text-muted">{toBanglaNumber(row.whatsapps)}</td>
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
