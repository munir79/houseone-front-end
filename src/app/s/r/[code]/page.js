"use client";

import { useParams } from "next/navigation";
import { BadgeCheck, Ban, X } from "lucide-react";
import Card from "@/components/ui/Card";
import Logo from "@/components/ui/Logo";
import Skeleton from "@/components/ui/Skeleton";
import { formatMoney } from "@/lib/formatMoney";
import { billTitle } from "@/lib/samityOptions";
import { formatDate } from "@/lib/tenancyOptions";
import { useVerifySamityReceiptQuery } from "@/redux/features/samity/samityApi";

const Row = ({ label, children }) => (
  <div className="flex justify-between gap-4 py-2 text-sm">
    <dt className="text-muted">{label}</dt>
    <dd className="text-right font-medium wrap-break-word">{children}</dd>
  </div>
);

// রসিদের QR — রসিদটা সমিতির খাতায় আছে কি না, বাতিল কি না; কারও নাম বা মোবাইল নেই
const ReceiptVerifyPage = () => {
  const { code } = useParams();
  const { data, error, isLoading } = useVerifySamityReceiptQuery(code);
  const receipt = data?.data;
  const isVoid = receipt?.status === "Void";

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col gap-4 px-4 py-6">
      <div className="flex justify-center">
        <Logo />
      </div>
      {isLoading ? (
        <Skeleton className="h-72 w-full rounded-2xl" />
      ) : error || !receipt ? (
        <Card className="flex flex-col items-center gap-2 py-10 text-center">
          <X className="h-10 w-10 text-danger" strokeWidth={1.5} aria-hidden="true" />
          <h1 className="text-lg font-semibold">এই রসিদ পাওয়া যায়নি</h1>
          <p className="text-sm text-muted">QR code টি HouseOne এর কোনো সমিতির রসিদের সাথে মেলেনি।</p>
        </Card>
      ) : (
        <Card data-receipt-verify className="flex flex-col gap-3">
          <div className="flex flex-col items-center gap-2 text-center">
            {isVoid ? <Ban className="h-12 w-12 text-danger" strokeWidth={1.5} aria-hidden="true" /> : <BadgeCheck className="h-12 w-12 text-success" strokeWidth={1.5} aria-hidden="true" />}
            <h1 className="text-lg font-bold">{isVoid ? "এই রসিদ বাতিল করা হয়েছে" : "রসিদটি সমিতির খাতায় আছে"}</h1>
          </div>
          <dl className="divide-y divide-border">
            <Row label="রসিদ নম্বর">
              <span className="font-mono">{receipt.receiptNo}</span>
            </Row>
            <Row label="সমিতি">{receipt.samityName}</Row>
            <Row label="মার্কেট">{receipt.marketName}</Row>
            <Row label="দোকান">{receipt.shopName}</Row>
            <Row label="কিসের">{billTitle(receipt)}</Row>
            <Row label="টাকা">{formatMoney(receipt.amount)}</Row>
            <Row label="তারিখ">{formatDate(receipt.paidAt)}</Row>
          </dl>
        </Card>
      )}
    </main>
  );
};

export default ReceiptVerifyPage;
