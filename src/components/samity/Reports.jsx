"use client";

import { useEffect, useRef, useState } from "react";
import { Copy, Download, Link2, MessageCircle, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import PdfSheet, { SheetRows, SheetSection } from "@/components/ui/PdfSheet";
import Select from "@/components/ui/Select";
import Skeleton from "@/components/ui/Skeleton";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { methodLabel } from "@/lib/paymentOptions";
import { downloadPdf } from "@/lib/pdf";
import { BILL_STATUS, billTitle, bnDate, bnMoney, monthName, monthsSince, samityReceiptLink, samityShopLink, samityViewLink, shopLabel, thisMonth } from "@/lib/samityOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import {
  useCreateSamityShopLinkMutation,
  useGetSamityDuesQuery,
  useGetSamityMonthQuery,
  useGetSamityReceiptCodeMutation,
  useGetSamityShopQuery,
  useGetSamityYearReportQuery,
} from "@/redux/features/samity/samityApi";

// ============================================================
// সব রিপোর্টের কাঠামো — পর্দায় যা দেখায় PDF এ ঠিক তাই; সংখ্যা বাংলায়
// ============================================================
const sumOf = (rows, pick) => rows.reduce((total, row) => total + pick(row), 0);
const viewQr = (samity) => (samity.publicLink?.token ? samityViewLink(samity.publicLink.token) : undefined);
const subtitleOf = (samity) => [samity.marketName, samity.area, samity.city].filter(Boolean).join(" · ");

// কমিটির পদে যিনি আছেন — স্বাক্ষরের নিচে নাম
const holderOf = (samity, role) =>
  samity.members
    .filter(({ status, roleNames }) => status === "Active" && roleNames.includes(role))
    .map(({ name }) => name)
    .join(", ");

const Signature = ({ label, name }) => (
  <div className="flex flex-col gap-1 pt-10">
    <span className="border-t border-neutral-400" />
    <span className="text-sm font-medium">{label}</span>
    <span className="text-xs text-neutral-500">{name}</span>
  </div>
);

const CommitteeSignatures = ({ samity }) => (
  <div className="grid grid-cols-3 gap-6">
    {["সভাপতি", "সাধারণ সম্পাদক", "কোষাধ্যক্ষ"].map((role) => (
      <Signature key={role} label={role} name={holderOf(samity, role)} />
    ))}
  </div>
);

// টেবিল — প্রথম কলাম বামে, বাকিগুলো ডানে
const SheetTable = ({ head, rows, foot }) => (
  <table className="w-full text-sm">
    <thead>
      <tr className="text-xs text-neutral-500">
        {head.map((label, index) => (
          <th key={label} className={`py-1 font-medium ${index === 0 ? "text-left" : "pl-3 text-right"}`}>
            {label}
          </th>
        ))}
      </tr>
    </thead>
    <tbody className="divide-y divide-neutral-200">
      {rows.map((cells, rowIndex) => (
        <tr key={rowIndex}>
          {cells.map((cell, index) => (
            <td key={index} className={`py-1.5 align-top ${index === 0 ? "text-left" : "pl-3 text-right tabular-nums"}`}>
              {cell}
            </td>
          ))}
        </tr>
      ))}
    </tbody>
    {foot && (
      <tfoot>
        <tr className="border-t-2 border-neutral-900 font-bold">
          {foot.map((cell, index) => (
            <td key={index} className={`py-1.5 ${index === 0 ? "text-left" : "pl-3 text-right tabular-nums"}`}>
              {cell}
            </td>
          ))}
        </tr>
      </tfoot>
    )}
  </table>
);

// Modal + PDF নামানো — sheet তৈরি হলেই বোতাম চালু; ভেতরের প্রথম পাতাটাই PDF হয়
const ReportModal = ({ title, fileName, isReady, onClose, toolbar = null, below = null, children }) => {
  const sheetRef = useRef(null);
  const [isWorking, setIsWorking] = useState(false);

  const handleDownload = async () => {
    setIsWorking(true);
    try {
      await downloadPdf(sheetRef.current.firstElementChild, fileName);
    } catch {
      toast.error("PDF তৈরি হয়নি। আবার চেষ্টা করুন।");
    } finally {
      setIsWorking(false);
    }
  };

  return (
    <Modal title={title} onClose={onClose} size="lg">
      <div data-samity-report className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {toolbar ?? <span />}
          <Button size="sm" isLoading={isWorking} disabled={!isReady} onClick={handleDownload}>
            <Download className="h-4 w-4" aria-hidden="true" />
            PDF নামান
          </Button>
        </div>
        {isReady ? <div ref={sheetRef}>{children}</div> : <Skeleton className="h-96 w-full rounded-xl" />}
        {below}
      </div>
    </Modal>
  );
};

// ============================================================
// মাসের হিসাব — সাধারণ সভা বা WhatsApp গ্রুপের জন্য; কোন দোকানের কত বাকি নেই
// ============================================================
export const MonthReportModal = ({ samity, month, onClose }) => {
  const { data } = useGetSamityMonthQuery({ id: samity._id, month });
  const detail = data?.data;
  const cash = detail ? sumOf(detail.places.filter(({ type }) => type === "Hand"), ({ amount }) => amount) : 0;
  const inAccounts = detail ? sumOf(detail.places.filter(({ type }) => type === "Account"), ({ amount }) => amount) : 0;

  return (
    <ReportModal title={`${monthName(month)} এর হিসাব`} fileName={`Samity-${month}.pdf`} isReady={Boolean(detail)} onClose={onClose}>
      {detail && (
        <PdfSheet
          title={`${samity.name} — মাসের হিসাব`}
          subtitle={`${subtitleOf(samity)} · ${monthName(month)}`}
          watermark={`${samity.name} · ${monthName(month)}`}
          docId={toBanglaNumber(month)}
          qrValue={viewQr(samity)}
          qrLabel="Scan করে সব হিসাব দেখুন"
          footerNote={detail.isClosed ? `হিসাব বন্ধ করেছেন ${detail.closedByName} · ${bnDate(detail.closedAt)}` : "এই মাসের হিসাব এখনো চলছে — চূড়ান্ত নয়।"}
        >
          <SheetSection title="তহবিল">
            <SheetRows
              rows={[
                ["আগের মাস থেকে তহবিল", bnMoney(detail.opening)],
                ["এ মাসে উঠেছে", bnMoney(detail.income)],
                ["এ মাসে খরচ", bnMoney(detail.expense)],
                ["মাস শেষে তহবিল", bnMoney(detail.closing)],
                ["কমিটির হাতে নগদ", bnMoney(cash)],
                ["ব্যাংক ও মোবাইল ব্যাংকিং", detail.hasAccounts ? bnMoney(inAccounts) : ""],
              ]}
            />
          </SheetSection>
          <SheetSection title="খাত ধরে খরচ">
            {detail.byCategory.length === 0 ? (
              <p className="text-sm text-neutral-500">এ মাসে খরচ নেই।</p>
            ) : (
              <SheetTable head={["খাত", "টাকা"]} rows={detail.byCategory.map(({ category, amount }) => [category, bnMoney(amount)])} foot={["মোট", bnMoney(detail.expense)]} />
            )}
          </SheetSection>
          <SheetSection title="চাঁদা আদায়">
            <SheetRows
              rows={[
                ["এ মাসের চাঁদা", bnMoney(detail.billed)],
                ["উঠেছে", bnMoney(detail.collectedForMonth)],
                ["বাকি দোকান", `${toBanglaNumber(detail.unpaidShops)}টি`],
              ]}
            />
          </SheetSection>
          <CommitteeSignatures samity={samity} />
        </PdfSheet>
      )}
    </ReportModal>
  );
};

// ============================================================
// বছরের হিসাব — বার্ষিক সাধারণ সভার জন্য
// ============================================================
export const YearReportModal = ({ samity, onClose }) => {
  const years = [...new Set(monthsSince(samity.startMonth).map((month) => month.slice(0, 4)))];
  const [year, setYear] = useState(years[0] ?? thisMonth().slice(0, 4));
  const { data, isFetching } = useGetSamityYearReportQuery({ id: samity._id, year });
  const report = data?.data?.year === year ? data.data : null;

  return (
    <ReportModal
      title="বছরের হিসাব"
      fileName={`Samity-${year}.pdf`}
      isReady={Boolean(report) && !isFetching}
      onClose={onClose}
      toolbar={<Select id="reportYear" compact aria-label="Year" options={years.map((value) => ({ value, label: toBanglaNumber(value) }))} value={year} onChange={(e) => setYear(e.target.value)} className="w-32" />}
    >
      {report && (
        <PdfSheet
          title={`${samity.name} — বছরের হিসাব ${toBanglaNumber(year)}`}
          subtitle={subtitleOf(samity)}
          watermark={`${samity.name} · ${toBanglaNumber(year)}`}
          docId={toBanglaNumber(year)}
          qrValue={viewQr(samity)}
          qrLabel="Scan করে সব হিসাব দেখুন"
          footerNote={report.months.every(({ isClosed }) => isClosed) ? "সব মাসের হিসাব বন্ধ।" : "কিছু মাসের হিসাব এখনো চলছে — চূড়ান্ত নয়।"}
        >
          <SheetSection title="সারসংক্ষেপ">
            <SheetRows
              rows={[
                ["বছরের শুরুতে তহবিল", bnMoney(report.opening)],
                ["বছরে উঠেছে", bnMoney(report.income)],
                ["বছরে খরচ", bnMoney(report.expense)],
                ["বছর শেষে তহবিল", bnMoney(report.closing)],
              ]}
            />
          </SheetSection>
          <SheetSection title="মাসে মাসে">
            <SheetTable
              head={["মাস", "উঠেছে", "খরচ", "মাস শেষে"]}
              rows={report.months.map((row) => [`${monthName(row.month)}${row.isClosed ? "" : " (চলছে)"}`, bnMoney(row.income), bnMoney(row.expense), bnMoney(row.closing)])}
              foot={["মোট", bnMoney(report.income), bnMoney(report.expense), bnMoney(report.closing)]}
            />
          </SheetSection>
          <SheetSection title="খাত ধরে বছরের খরচ">
            {report.byCategory.length === 0 ? (
              <p className="text-sm text-neutral-500">এ বছরে খরচ নেই।</p>
            ) : (
              <SheetTable head={["খাত", "টাকা"]} rows={report.byCategory.map(({ category, amount }) => [category, bnMoney(amount)])} foot={["মোট", bnMoney(report.expense)]} />
            )}
          </SheetSection>
          <CommitteeSignatures samity={samity} />
        </PdfSheet>
      )}
    </ReportModal>
  );
};

// ============================================================
// বাকির তালিকা — শুধু কমিটির জন্য; মোবাইল নম্বরসহ
// ============================================================
export const DuesReportModal = ({ samity, onClose }) => {
  const { data } = useGetSamityDuesQuery(samity._id);
  const rows = data?.data;

  return (
    <ReportModal title="বাকির তালিকা" fileName={`Samity-dues-${thisMonth()}.pdf`} isReady={Boolean(rows)} onClose={onClose}>
      {rows && (
        <PdfSheet title={`${samity.name} — বাকির তালিকা`} subtitle={`${subtitleOf(samity)} · ${bnDate(new Date())}`} watermark={`${samity.name} · শুধু কমিটির জন্য`} footerNote="শুধু কমিটির জন্য — বাইরে পাঠাবেন না।">
          {rows.length === 0 ? (
            <p className="text-sm">কোনো বাকি নেই।</p>
          ) : (
            <SheetTable
              head={["দোকান", "কে দেবেন", "কোন মাস", "বাকি"]}
              rows={rows.map((row) => [
                shopLabel(row.shopName, row.businessName),
                <span key="payer">
                  {row.payer.name || "—"}
                  {row.payer.phone && <span className="block text-xs text-neutral-500">{toBanglaNumber(row.payer.phone)}</span>}
                  {row.formerPayers?.length > 0 && <span className="block text-xs text-neutral-500">আগের: {row.formerPayers.join(", ")}</span>}
                </span>,
                row.months.map((month) => (/^\d{4}-\d{2}$/.test(month) ? monthName(month) : month)).join(", "),
                bnMoney(row.due),
              ])}
              foot={[`${toBanglaNumber(rows.length)}টি দোকান`, "", "", bnMoney(sumOf(rows, ({ due }) => due))]}
            />
          )}
        </PdfSheet>
      )}
    </ReportModal>
  );
};

// ============================================================
// দোকানের হিসাব — PDF আর মালিকের নিজের link
// ============================================================
const OwnerLink = ({ samity, can, shop }) => {
  const [createLink, { isLoading }] = useCreateSamityShopLinkMutation();
  const token = shop.statementLink?.token;
  const link = token ? samityShopLink(token) : null;
  const payer = shop.payer === "Occupant" && shop.occupantName ? { name: shop.occupantName, phone: shop.occupantPhone } : { name: shop.ownerName, phone: shop.ownerPhone };
  const message = link && `${samity.name}\nদোকান ${shopLabel(shop.name, shop.businessName)}${shop.due > 0 ? `\nবাকি ${bnMoney(shop.due)}` : ""}\nআপনার দোকানের সব বিল আর রসিদ দেখুন:\n${link}`;

  const handleCreate = async () => {
    try {
      await createLink({ id: samity._id, shopId: shop._id }).unwrap();
      toast.success(token ? "নতুন link তৈরি হয়েছে — আগেরটা বন্ধ" : "মালিকের link তৈরি হয়েছে");
    } catch (err) {
      toast.error(getErrorMessage(err, "link তৈরি হয়নি।"));
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      toast.success("link copy হয়েছে");
    } catch {
      toast.error("copy করা যায়নি");
    }
  };

  return (
    <div data-owner-link className="flex flex-col gap-2 rounded-xl border border-border p-3">
      <p className="flex items-center gap-2 text-sm font-semibold">
        <Link2 className="h-4 w-4 text-primary" aria-hidden="true" />
        {payer.name ? `${payer.name} এর নিজের link` : "মালিকের নিজের link"}
      </p>
      <p className="text-xs text-muted">login ছাড়া শুধু এই দোকানের বিল, বাকি আর রসিদ দেখা যায়। হাতবদল হলে link নিজে থেকে বন্ধ হয়।</p>
      {link && (
        <p data-owner-link-url className="rounded-lg bg-background px-2.5 py-1.5 font-mono text-xs break-all select-all">
          {link}
        </p>
      )}
      {can("collect") || link ? (
        <div className="flex flex-wrap gap-2">
          {link && (
            <>
              <Button size="sm" variant="outline" onClick={handleCopy}>
                <Copy className="h-4 w-4" aria-hidden="true" />
                Copy
              </Button>
              <a href={`https://wa.me/${payer.phone ? `88${payer.phone}` : ""}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-sm font-semibold hover:bg-primary-soft">
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                {payer.phone ? `${payer.name || "মালিক"} কে WhatsApp` : "WhatsApp-এ পাঠান"}
              </a>
            </>
          )}
          {can("collect") && (
            <Button size="sm" variant={link ? "ghost" : "primary"} isLoading={isLoading} onClick={handleCreate}>
              {link ? <RefreshCw className="h-4 w-4" aria-hidden="true" /> : <Link2 className="h-4 w-4" aria-hidden="true" />}
              {link ? "link বদলান" : "link তৈরি করুন"}
            </Button>
          )}
        </div>
      ) : (
        <p className="text-xs text-muted">&quot;চাঁদা নেওয়া&quot; অনুমতি যাঁর আছে তিনি link তৈরি করবেন।</p>
      )}
    </div>
  );
};

export const ShopStatementModal = ({ samity, can, shopId, onClose }) => {
  const { data } = useGetSamityShopQuery({ id: samity._id, shopId });
  const shop = data?.data;
  const payerName = shop && (shop.payer === "Occupant" && shop.occupantName ? shop.occupantName : shop.ownerName);

  return (
    <ReportModal title={shop ? `${shopLabel(shop.name, shop.businessName)} এর হিসাব` : "দোকানের হিসাব"} fileName={`Shop-${shop?.name ?? ""}.pdf`} isReady={Boolean(shop)} onClose={onClose} below={shop && <OwnerLink samity={samity} can={can} shop={shop} />}>
      {shop && (
        <PdfSheet
          title={`দোকান ${shopLabel(shop.name, shop.businessName)} — হিসাব`}
          subtitle={`${samity.name} · ${samity.marketName}`}
          watermark={`${samity.name} · ${shop.name}`}
          docId={shop.name}
          qrValue={shop.statementLink?.token ? samityShopLink(shop.statementLink.token) : undefined}
          qrLabel="Scan করে হিসাব দেখুন"
          footerNote={`${bnDate(new Date())} পর্যন্ত`}
        >
          <SheetSection title="দোকান">
            <SheetRows
              rows={[
                ["মালিক", shop.ownerVacant ? "মালিক নেই" : shop.ownerName],
                ["যিনি চালান", shop.occupantName || "মালিক নিজে"],
                ["চাঁদা দেন", payerName],
                ["মাসিক চাঁদা", bnMoney(shop.monthlyFee)],
                ["মোট বাকি", bnMoney(shop.due)],
              ]}
            />
          </SheetSection>
          <SheetSection title="বিল">
            {shop.bills.length === 0 ? (
              <p className="text-sm text-neutral-500">কোনো বিল নেই।</p>
            ) : (
              <SheetTable
                head={["বিল", "চাঁদা", "দিয়েছেন", "বাকি"]}
                rows={shop.bills.map((bill) => [`${billTitle(bill)}${bill.payerName && bill.payerName !== payerName ? ` (${bill.payerName})` : ""} · ${BILL_STATUS[bill.status].label}`, bnMoney(bill.amount), bnMoney(bill.paid), bnMoney(bill.amount - bill.paid)])}
                foot={["মোট", bnMoney(sumOf(shop.bills, ({ amount }) => amount)), bnMoney(sumOf(shop.bills, ({ paid }) => paid)), bnMoney(shop.due)]}
              />
            )}
          </SheetSection>
          <SheetSection title="রসিদ">
            {shop.receipts.length === 0 ? (
              <p className="text-sm text-neutral-500">কোনো রসিদ নেই।</p>
            ) : (
              <SheetTable
                head={["রসিদ", "তারিখ", "টাকা"]}
                rows={shop.receipts.map((receipt) => [`${receipt.receiptNo} · ${billTitle(receipt)}${receipt.status === "Void" ? " (বাতিল)" : ""}`, bnDate(receipt.paidAt), bnMoney(receipt.amount)])}
              />
            )}
          </SheetSection>
        </PdfSheet>
      )}
    </ReportModal>
  );
};

// ============================================================
// রসিদ — QR scan করলে রসিদটা আসল কি না দেখা যায়
// ============================================================
export const ReceiptPdfModal = ({ samity, receipt, onClose }) => {
  const [getCode] = useGetSamityReceiptCodeMutation();
  const [code, setCode] = useState(receipt.verifyCode ?? null);

  useEffect(() => {
    if (code) return;
    getCode({ id: samity._id, receiptId: receipt._id })
      .unwrap()
      .then(({ data }) => setCode(data.verifyCode))
      .catch(() => setCode(""));
  }, [code, getCode, samity._id, receipt._id]);

  const isVoid = receipt.status === "Void";
  return (
    <ReportModal title={`রসিদ ${receipt.receiptNo}`} fileName={`Receipt-${receipt.receiptNo}.pdf`} isReady={code !== null} onClose={onClose}>
      {code !== null && (
        <PdfSheet
          title={`${samity.name} — চাঁদার রসিদ`}
          subtitle={subtitleOf(samity)}
          watermark={isVoid ? "বাতিল রসিদ" : `${samity.name} · ${receipt.receiptNo}`}
          docId={receipt.receiptNo}
          qrValue={code ? samityReceiptLink(code) : undefined}
          qrLabel="Scan করে যাচাই করুন"
          footerNote={isVoid ? `এই রসিদ বাতিল · কারণ: ${receipt.voidReason}` : "ধন্যবাদ।"}
        >
          <SheetSection title="রসিদ">
            <SheetRows
              rows={[
                ["দোকান", shopLabel(receipt.shopName, receipt.businessName)],
                ["যিনি দিলেন", receipt.payerName],
                ["কিসের", billTitle(receipt)],
                ["টাকা", bnMoney(receipt.amount)],
                ["কীভাবে", methodLabel(receipt.method)],
                ["জমা হয়েছে", receipt.toAccountName],
                ["লেনদেন নম্বর", receipt.trxId],
                ["তারিখ", bnDate(receipt.paidAt)],
                ["অবস্থা", isVoid ? "বাতিল" : "গৃহীত"],
              ]}
            />
          </SheetSection>
          <div className="grid grid-cols-2 gap-8">
            <Signature label="গ্রহণকারী" name={`${receipt.collectorName}${receipt.collectorRoles ? ` (${receipt.collectorRoles})` : ""}`} />
            <span />
          </div>
        </PdfSheet>
      )}
    </ReportModal>
  );
};
