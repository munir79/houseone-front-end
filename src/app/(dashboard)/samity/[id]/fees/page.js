"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, BookOpen, ClipboardList, FileText, Gift, Plus, Trash2, Wallet } from "lucide-react";
import { toast } from "sonner";
import { LevyModal } from "@/components/samity/FundModals";
import { CollectModal, VoidModal } from "@/components/samity/MoneyModals";
import { DuesReportModal, ReceiptPdfModal, ShopStatementModal } from "@/components/samity/Reports";
import SamityShell from "@/components/samity/SamityShell";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import EmptyState from "@/components/ui/EmptyState";
import Select from "@/components/ui/Select";
import Skeleton from "@/components/ui/Skeleton";
import StatStrip from "@/components/ui/StatStrip";
import Tabs from "@/components/ui/Tabs";
import { formatMoney } from "@/lib/formatMoney";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { methodLabel } from "@/lib/paymentOptions";
import { BILL_STATUS, billTitle, monthName, monthsSince, shopLabel, shortMonth, thisMonth } from "@/lib/samityOptions";
import { formatDate } from "@/lib/tenancyOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import {
  useDeleteSamityLevyMutation,
  useGenerateSamityBillsMutation,
  useGetSamityBillsQuery,
  useGetSamityDuesQuery,
  useGetSamityFeeBookQuery,
  useGetSamityLeviesQuery,
  useGetSamityLevyQuery,
  useGetSamityReceiptsQuery,
  useVoidSamityReceiptMutation,
} from "@/redux/features/samity/samityApi";

const TABS = [
  { value: "bills", label: "মাসের বিল" },
  { value: "levies", label: "বিশেষ চাঁদা" },
  { value: "dues", label: "বাকি" },
  { value: "receipts", label: "রসিদ" },
  { value: "book", label: "চাঁদার খাতা" },
];

const MonthPicker = ({ samity, month, onChange }) => (
  <Select id="feeMonth" compact aria-label="Month" options={monthsSince(samity.startMonth).map((value) => ({ value, label: monthName(value) }))} value={month} onChange={(e) => onChange(e.target.value)} className="w-full sm:w-48" />
);

// মাসের বিল — বিল তৈরি, কে দিয়েছেন কে দেননি, টাকা নেওয়া
const Bills = ({ samity, can, onCollect }) => {
  const [month, setMonth] = useState(thisMonth());
  const { data, isLoading } = useGetSamityBillsQuery({ id: samity._id, month });
  const [generate, { isLoading: isGenerating }] = useGenerateSamityBillsMutation();
  const result = data?.data;

  const handleGenerate = async () => {
    try {
      const { data: made } = await generate({ id: samity._id, month }).unwrap();
      toast.success(made.created ? `${toBanglaNumber(made.created)}টি দোকানের বিল হয়েছে` : "সব দোকানের বিল আগেই হয়েছে");
    } catch (err) {
      toast.error(getErrorMessage(err, "বিল তৈরি হয়নি।"));
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <MonthPicker samity={samity} month={month} onChange={setMonth} />
        {can("fees") && result?.notBilled > 0 && (
          <Button size="sm" isLoading={isGenerating} onClick={handleGenerate}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            {toBanglaNumber(result.notBilled)}টি দোকানের বিল করুন
          </Button>
        )}
      </div>

      {isLoading || !result ? (
        <Skeleton className="h-48 w-full rounded-2xl" />
      ) : (
        <>
          <StatStrip
            items={[
              { key: "billed", label: "মোট চাঁদা", value: formatMoney(result.summary.billed), hint: `${toBanglaNumber(result.summary.count)}টি দোকান`, icon: ClipboardList },
              { key: "collected", label: "উঠেছে", value: formatMoney(result.summary.collected), hint: `${toBanglaNumber(result.summary.paidCount)}টি পুরো দিয়েছে`, icon: Wallet, tone: "blue" },
              { key: "due", label: "বাকি", value: formatMoney(result.summary.due), icon: BookOpen, tone: "red" },
            ]}
          />
          {result.isClosed && <p className="rounded-xl bg-background px-3 py-2 text-sm text-muted">{monthName(month)} এর হিসাব বন্ধ।</p>}
          {result.vacantShops > 0 && <p data-vacant-note className="rounded-xl border border-warning/40 bg-warning-soft px-3 py-2 text-sm text-warning-foreground">{toBanglaNumber(result.vacantShops)}টি দোকানের মালিক নেই — নতুন মালিক যোগ না হওয়া পর্যন্ত সেগুলোর বিল হবে না (দোকান পাতায় &quot;হাতবদল&quot;)।</p>}
          <Card flush className="overflow-hidden">
            {result.bills.length === 0 ? (
              <EmptyState icon={ClipboardList} title="এই মাসের বিল হয়নি" description={can("fees") ? "উপরের বোতাম চেপে সব দোকানের বিল করুন।" : "কমিটির যাঁর অনুমতি আছে তিনি বিল করবেন।"} />
            ) : (
              <ul data-fee-bills className="divide-y divide-border">
                {result.bills.map((bill) => (
                  <li key={bill._id} data-fee-bill={bill.shopName} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold wrap-break-word">{shopLabel(bill.shopName, bill.businessName)}</span>
                      <span className="block text-xs text-muted">{bill.payer?.name || "—"}</span>
                    </span>
                    <span className="flex shrink-0 flex-wrap items-center gap-2">
                      <span className="text-sm tabular-nums">
                        {formatMoney(bill.paid)} / {formatMoney(bill.amount)}
                      </span>
                      <Badge variant={BILL_STATUS[bill.status].variant}>{BILL_STATUS[bill.status].label}</Badge>
                      {can("collect") && bill.status !== "Paid" && (
                        <Button size="sm" variant="outline" onClick={() => onCollect(bill)}>
                          টাকা নিন
                        </Button>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      )}
    </div>
  );
};

// বাকির তালিকা — দোকান ধরে, পুরনো মাস আগে
const Dues = ({ samity, can, onCollect }) => {
  const { data, isLoading } = useGetSamityDuesQuery(samity._id);
  const [isPdf, setIsPdf] = useState(false);
  const [statementOf, setStatementOf] = useState(null);
  const rows = data?.data ?? [];
  if (isLoading) return <Skeleton className="h-48 w-full rounded-2xl" />;
  return (
    <div className="flex flex-col gap-4">
      {rows.length > 0 && (
        <Button size="sm" variant="outline" className="w-fit self-end" onClick={() => setIsPdf(true)}>
          <FileText className="h-4 w-4" aria-hidden="true" />
          বাকির তালিকা PDF
        </Button>
      )}
      <Card flush className="overflow-hidden">
        {rows.length === 0 ? (
          <EmptyState icon={Wallet} title="কোনো বাকি নেই" description="সব দোকানের চাঁদা উঠে গেছে।" />
        ) : (
          <ul data-samity-dues className="divide-y divide-border">
            {rows.map((row) => (
              <li key={row.shopId} data-due-shop={row.shopName} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <span className="min-w-0">
                  <span className="block text-sm font-semibold">
                    {shopLabel(row.shopName, row.businessName)} · {row.payer.name || "—"}
                  </span>
                  {row.formerPayers?.length > 0 && <span className="block text-xs text-warning-foreground">আগের: {row.formerPayers.join(", ")}</span>}
                  <span className="block text-xs text-muted">{row.months.map((month) => (/^\d{4}-\d{2}$/.test(month) ? monthName(month) : month)).join(", ")}</span>
                </span>
                <span className="flex shrink-0 flex-wrap items-center gap-2">
                  <Badge variant="danger">{formatMoney(row.due)}</Badge>
                  <Button size="sm" variant="ghost" onClick={() => setStatementOf(row.shopId)}>
                    হিসাব ও link
                  </Button>
                  {can("collect") && (
                    <Button size="sm" variant="outline" onClick={() => onCollect({ ...row.bills[0], _id: row.bills[0]._id, shopName: row.shopName, businessName: row.businessName, amount: row.bills[0].balance, paid: 0, payer: row.payer })}>
                      পুরনোটা নিন
                    </Button>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
      {isPdf && <DuesReportModal samity={samity} onClose={() => setIsPdf(false)} />}
      {statementOf && <ShopStatementModal samity={samity} can={can} shopId={statementOf} onClose={() => setStatementOf(null)} />}
    </div>
  );
};

// রসিদ — মাস ধরে; বাতিল হলে কাটা দাগ, কারণসহ
const Receipts = ({ samity, can }) => {
  const [month, setMonth] = useState(thisMonth());
  const [voiding, setVoiding] = useState(null);
  const [printing, setPrinting] = useState(null);
  const { data, isLoading } = useGetSamityReceiptsQuery({ id: samity._id, month });
  const [voidReceipt, { isLoading: isVoiding }] = useVoidSamityReceiptMutation();
  const receipts = data?.data ?? [];

  const handleVoid = async (reason) => {
    try {
      await voidReceipt({ id: samity._id, receiptId: voiding._id, reason }).unwrap();
      toast.success("রসিদ বাতিল হয়েছে");
      setVoiding(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "বাতিল হয়নি।"));
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <MonthPicker samity={samity} month={month} onChange={setMonth} />
      {isLoading ? (
        <Skeleton className="h-48 w-full rounded-2xl" />
      ) : (
        <Card flush className="overflow-hidden">
          {receipts.length === 0 ? (
            <EmptyState icon={ClipboardList} title="এই মাসে কোনো রসিদ নেই" description="টাকা নিলে এখানে রসিদ দেখাবে।" />
          ) : (
            <ul data-samity-receipts className="divide-y divide-border">
              {receipts.map((receipt) => {
                const isVoid = receipt.status === "Void";
                return (
                  <li key={receipt._id} data-samity-receipt={receipt.receiptNo} className="flex flex-col gap-1 px-4 py-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className={isVoid ? "text-sm text-muted line-through" : "text-sm font-semibold"}>
                        {receipt.receiptNo} · {shopLabel(receipt.shopName, receipt.businessName)} · {billTitle(receipt)}
                      </span>
                      <span className="flex items-center gap-2">
                        <span className={isVoid ? "text-sm text-muted line-through tabular-nums" : "text-sm font-semibold tabular-nums"}>{formatMoney(receipt.amount)}</span>
                        {isVoid && <Badge variant="danger">বাতিল</Badge>}
                        {receipt.late && <Badge variant="warning">বন্ধের পরে যোগ</Badge>}
                        <Button size="sm" variant="ghost" aria-label={`PDF ${receipt.receiptNo}`} onClick={() => setPrinting(receipt)}>
                          <FileText className="h-4 w-4" aria-hidden="true" />
                          PDF
                        </Button>
                        {!isVoid && can("voidReceipt") && (
                          <Button size="sm" variant="ghost" onClick={() => setVoiding(receipt)}>
                            বাতিল
                          </Button>
                        )}
                      </span>
                    </div>
                    <p className="text-xs text-muted">
                      {formatDate(receipt.paidAt)} · {methodLabel(receipt.method)} · {receipt.payerName || "—"} · নিয়েছেন {receipt.collectorName}
                      {receipt.collectorRoles ? ` (${receipt.collectorRoles})` : ""}
                      {receipt.toAccountName ? ` · সরাসরি ${receipt.toAccountName} এ${receipt.trxId ? ` (${receipt.trxId})` : ""}` : ""}
                    </p>
                    {receipt.late && <p className="text-xs text-warning-foreground">বন্ধের পরে যোগ · {formatDate(receipt.late.at)} · {receipt.late.byName} · কারণ: {receipt.late.reason}</p>}
                    {isVoid && <p className="text-xs text-danger">বাতিল করেছেন {receipt.voidedByName} · কারণ: {receipt.voidReason}</p>}
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      )}
      {printing && <ReceiptPdfModal samity={samity} receipt={printing} onClose={() => setPrinting(null)} />}
      {voiding && <VoidModal title={`রসিদ ${voiding.receiptNo} বাতিল`} description="রসিদ মুছে যাবে না — বাতিল দাগ পড়বে, আর দোকানের বাকি আবার ফিরবে।" isLoading={isVoiding} onConfirm={handleVoid} onClose={() => setVoiding(null)} />}
    </div>
  );
};

// একটা বিশেষ চাঁদা — দোকান ধরে কে দিয়েছেন কে বাকি
const LevyDetail = ({ samity, can, levyId, onBack, onCollect }) => {
  const { data, isLoading } = useGetSamityLevyQuery({ id: samity._id, levyId });
  const [deleteLevy, { isLoading: isDeleting }] = useDeleteSamityLevyMutation();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const levy = data?.data;

  const handleDelete = async () => {
    try {
      await deleteLevy({ id: samity._id, levyId }).unwrap();
      toast.success("বিশেষ চাঁদা মুছে গেছে");
      onBack();
    } catch (err) {
      toast.error(getErrorMessage(err, "মোছা যায়নি।"));
      setIsDeleteOpen(false);
    }
  };

  if (isLoading || !levy) return <Skeleton className="h-48 w-full rounded-2xl" />;
  return (
    <div data-levy-detail className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button size="sm" variant="ghost" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          সব বিশেষ চাঁদা
        </Button>
        {can("fees") && levy.summary.collected === 0 && (
          <Button size="sm" variant="outline" onClick={() => setIsDeleteOpen(true)}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            মুছুন
          </Button>
        )}
      </div>
      <div className="min-w-0">
        <h2 className="text-lg font-bold wrap-break-word">{levy.name}</h2>
        <p className="text-sm text-muted">
          {monthName(levy.month)} · প্রতি দোকানে {formatMoney(levy.amount)} · করেছেন {levy.createdByName}
          {levy.note ? ` · ${levy.note}` : ""}
        </p>
      </div>
      <StatStrip
        items={[
          { key: "billed", label: "মোট", value: formatMoney(levy.summary.billed), hint: `${toBanglaNumber(levy.summary.count)}টি দোকান`, icon: Gift },
          { key: "collected", label: "উঠেছে", value: formatMoney(levy.summary.collected), hint: `${toBanglaNumber(levy.summary.paidCount)}টি পুরো দিয়েছে`, icon: Wallet, tone: "blue" },
          { key: "due", label: "বাকি", value: formatMoney(levy.summary.due), icon: BookOpen, tone: "red" },
        ]}
      />
      <Card flush className="overflow-hidden">
        <ul data-levy-bills className="divide-y divide-border">
          {levy.bills.map((bill) => (
            <li key={bill._id} data-levy-bill={bill.shopName} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <span className="min-w-0">
                <span className="block text-sm font-semibold wrap-break-word">{shopLabel(bill.shopName, bill.businessName)}</span>
                <span className="block text-xs text-muted">{bill.payer?.name || "—"}</span>
              </span>
              <span className="flex shrink-0 flex-wrap items-center gap-2">
                <span className="text-sm tabular-nums">
                  {formatMoney(bill.paid)} / {formatMoney(bill.amount)}
                </span>
                <Badge variant={BILL_STATUS[bill.status].variant}>{BILL_STATUS[bill.status].label}</Badge>
                {can("collect") && bill.status !== "Paid" && (
                  <Button size="sm" variant="outline" onClick={() => onCollect(bill)}>
                    টাকা নিন
                  </Button>
                )}
              </span>
            </li>
          ))}
        </ul>
      </Card>
      {isDeleteOpen && <ConfirmDialog title={`"${levy.name}" মুছবেন?`} message="কোনো রসিদ না হয়ে থাকলেই মোছা যায় — সব দোকানের এই বিল মুছে যাবে।" isLoading={isDeleting} onConfirm={handleDelete} onClose={() => setIsDeleteOpen(false)} />}
    </div>
  );
};

// বিশেষ চাঁদা — ঈদ, মেরামতের মতো একবারের চাঁদা; কত উঠেছে
const Levies = ({ samity, can, onCollect }) => {
  const { data, isLoading } = useGetSamityLeviesQuery(samity._id);
  const [openId, setOpenId] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const levies = data?.data ?? [];

  if (openId) return <LevyDetail samity={samity} can={can} levyId={openId} onBack={() => setOpenId(null)} onCollect={onCollect} />;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted">মাসিক চাঁদার বাইরে একবারের চাঁদা — যেমন ঈদ বোনাস, ছাদ মেরামত।</p>
        {can("fees") && (
          <Button size="sm" onClick={() => setIsCreating(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            নতুন বিশেষ চাঁদা
          </Button>
        )}
      </div>
      {isLoading ? (
        <Skeleton className="h-48 w-full rounded-2xl" />
      ) : levies.length === 0 ? (
        <Card>
          <EmptyState icon={Gift} title="কোনো বিশেষ চাঁদা নেই" description={can("fees") ? "উপরের বোতাম চেপে সব দোকান বা বাছা দোকানে বিল করুন।" : "কমিটির যাঁর অনুমতি আছে তিনি করবেন।"} />
        </Card>
      ) : (
        <ul data-samity-levies className="grid gap-3 sm:grid-cols-2">
          {levies.map((levy) => {
            const percent = levy.billed ? Math.round((levy.paid / levy.billed) * 100) : 0;
            return (
              <li key={levy._id}>
                <button type="button" data-samity-levy={levy.name} onClick={() => setOpenId(levy._id)} className="flex w-full flex-col gap-2 rounded-2xl border border-border bg-surface p-4 text-left shadow-card hover:border-primary">
                  <span className="flex items-start justify-between gap-2">
                    <span className="min-w-0 text-sm font-semibold wrap-break-word">{levy.name}</span>
                    <span className="shrink-0 text-xs text-muted">{monthName(levy.month)}</span>
                  </span>
                  <span className="text-xs text-muted">
                    {toBanglaNumber(levy.count)}টি দোকান × {formatMoney(levy.amount)} · {toBanglaNumber(levy.paidCount)}টি পুরো দিয়েছে
                  </span>
                  <span className="h-2 overflow-hidden rounded-full bg-background" aria-hidden="true">
                    <span className="block h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
                  </span>
                  <span className="text-sm tabular-nums">
                    উঠেছে <span className="font-semibold">{formatMoney(levy.paid)}</span> / {formatMoney(levy.billed)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {isCreating && <LevyModal samity={samity} onClose={() => setIsCreating(false)} />}
    </div>
  );
};

// চাঁদার খাতা — দোকান × ১২ মাস
const FeeBook = ({ samity }) => {
  const [year, setYear] = useState(thisMonth().slice(0, 4));
  const { data, isLoading } = useGetSamityFeeBookQuery({ id: samity._id, year });
  const years = [...new Set(monthsSince(samity.startMonth).map((month) => month.slice(0, 4)))];
  const months = Array.from({ length: 12 }, (_, index) => String(index + 1).padStart(2, "0"));
  const mark = { Paid: ["✓", "bg-success-soft text-success-foreground"], Partial: ["½", "bg-warning-soft text-warning-foreground"], Unpaid: ["✗", "bg-danger-soft text-danger-foreground"] };

  return (
    <div className="flex flex-col gap-4">
      <Select id="bookYear" compact aria-label="Year" options={years.map((value) => ({ value, label: toBanglaNumber(value) }))} value={year} onChange={(e) => setYear(e.target.value)} className="w-full sm:w-32" />
      {isLoading ? (
        <Skeleton className="h-48 w-full rounded-2xl" />
      ) : (
        <Card flush className="overflow-x-auto">
          <table data-fee-book className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-border bg-background text-xs text-muted">
                <th className="sticky left-0 bg-background px-3 py-2 text-left font-medium">দোকান</th>
                {months.map((month) => (
                  <th key={month} className="px-1 py-2 font-medium">
                    {shortMonth(`${year}-${month}`).slice(0, 3)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(data?.data?.rows ?? []).map((row) => (
                <tr key={row.shopId}>
                  <td className="sticky left-0 max-w-40 bg-surface px-3 py-2">
                    <span className="block font-medium whitespace-nowrap">{row.shopName}</span>
                    {row.businessName && <span className="block truncate text-xs text-muted">{row.businessName}</span>}
                  </td>
                  {months.map((month) => {
                    const cell = row.months[month];
                    const [symbol, tone] = cell ? mark[cell.status] : ["", ""];
                    return (
                      <td key={month} className="px-1 py-1.5 text-center">
                        {cell ? (
                          <span title={`${formatMoney(cell.paid)} / ${formatMoney(cell.amount)}`} className={`inline-flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold ${tone}`}>
                            {symbol}
                          </span>
                        ) : (
                          <span className="text-muted">·</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
      <p className="text-xs text-muted">✓ দিয়েছেন · ½ কিছু বাকি · ✗ বাকি · ফাঁকা মানে সে মাসের বিল হয়নি</p>
    </div>
  );
};

const Fees = ({ samity, can }) => {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState(TABS.some(({ value }) => value === searchParams.get("tab")) ? searchParams.get("tab") : "bills");
  const [collecting, setCollecting] = useState(null);
  return (
    <div className="flex flex-col gap-4">
      <Tabs label="Fee sections" tabs={TABS} active={tab} onChange={setTab} />
      {tab === "bills" && <Bills samity={samity} can={can} onCollect={setCollecting} />}
      {tab === "levies" && <Levies samity={samity} can={can} onCollect={setCollecting} />}
      {tab === "dues" && <Dues samity={samity} can={can} onCollect={setCollecting} />}
      {tab === "receipts" && <Receipts samity={samity} can={can} />}
      {tab === "book" && <FeeBook samity={samity} />}
      {collecting && <CollectModal samity={samity} bill={collecting} can={can} onClose={() => setCollecting(null)} />}
    </div>
  );
};

const SamityFeesPage = () => (
  <Suspense>
    <SamityShell title="চাঁদা ও রসিদ">{(samity, can) => <Fees samity={samity} can={can} />}</SamityShell>
  </Suspense>
);

export default SamityFeesPage;
