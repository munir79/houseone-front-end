"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, ArrowLeftRight, ArrowRight, CheckCircle2, ChevronRight, FileText, Landmark, Lock, Smartphone, Unlock, Wallet } from "lucide-react";
import { toast } from "sonner";
import { TransferModal } from "@/components/samity/FundModals";
import { MonthReportModal, YearReportModal } from "@/components/samity/Reports";
import { VoidModal } from "@/components/samity/MoneyModals";
import SamityShell from "@/components/samity/SamityShell";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Modal from "@/components/ui/Modal";
import Select from "@/components/ui/Select";
import Skeleton from "@/components/ui/Skeleton";
import Tabs from "@/components/ui/Tabs";
import Textarea from "@/components/ui/Textarea";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/formatMoney";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { accountKindLabel, monthName, monthsSince, placeLabel, shopLabel, thisMonth, transferKind } from "@/lib/samityOptions";
import { formatDate } from "@/lib/tenancyOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import {
  useCloseSamityMonthMutation,
  useGetSamityMonthQuery,
  useGetSamityMonthsQuery,
  useGetSamityOverviewQuery,
  useGetSamityPlaceLedgerQuery,
  useGetSamityTransfersQuery,
  useReopenSamityMonthMutation,
  useVoidSamityTransferMutation,
} from "@/redux/features/samity/samityApi";

const TABS = [
  { value: "months", label: "মাসের হিসাব" },
  { value: "places", label: "টাকা কোথায়" },
  { value: "transfers", label: "টাকা সরানো" },
];

const PLACE_ICON = { Hand: Wallet, Bank: Landmark, Mobile: Smartphone };

const MonthPicker = ({ id, samity, month, onChange }) => (
  <Select id={id} compact aria-label="Month" options={monthsSince(samity.startMonth).map((value) => ({ value, label: monthName(value) }))} value={month} onChange={(e) => onChange(e.target.value)} className="w-full sm:w-48" />
);

const Line = ({ label, value, strong, tone }) => (
  <div className={cn("flex justify-between gap-3", strong ? "text-base font-bold" : "text-sm", tone)}>
    <dt className="min-w-0">{label}</dt>
    <dd className="shrink-0 tabular-nums">{value}</dd>
  </div>
);

const percentOf = (row) => (row.billed ? Math.round((row.collectedForMonth / row.billed) * 100) : null);

// একটা মাসের পুরো হিসাব — মিলিয়ে দেখা, টাকা কোথায় কত, রসিদ, খরচ, টাকা সরানো; বন্ধ ও আবার খোলা
// canClose — ক্রমে বন্ধ: সবচেয়ে পুরনো খোলা (আর শেষ হওয়া) মাসটাই
const MonthDetail = ({ samity, can, month, canClose, isLatestClosed, onClose }) => {
  const { data, isLoading } = useGetSamityMonthQuery({ id: samity._id, month });
  const [closeMonth, { isLoading: isClosing }] = useCloseSamityMonthMutation();
  const [reopenMonth, { isLoading: isReopening }] = useReopenSamityMonthMutation();
  const [reason, setReason] = useState("");
  const [isReopenOpen, setIsReopenOpen] = useState(false);
  const [isPdf, setIsPdf] = useState(false);
  const detail = data?.data;

  const handleClose = async () => {
    try {
      await closeMonth({ id: samity._id, month }).unwrap();
      toast.success(`${monthName(month)} এর হিসাব বন্ধ হয়েছে`);
    } catch (err) {
      toast.error(getErrorMessage(err, "বন্ধ করা যায়নি।"));
    }
  };

  const handleReopen = async () => {
    try {
      await reopenMonth({ id: samity._id, month, reason }).unwrap();
      toast.success(`${monthName(month)} আবার খোলা হয়েছে`);
      setIsReopenOpen(false);
    } catch (err) {
      toast.error(getErrorMessage(err, "খোলা যায়নি।"));
    }
  };

  if (isPdf) return <MonthReportModal samity={samity} month={month} onClose={() => setIsPdf(false)} />;

  return (
    <Modal title={`${monthName(month)} এর হিসাব`} onClose={onClose} size="lg">
      {isLoading || !detail ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : (
        <div data-month-detail className="flex flex-col gap-4">
          <Button size="sm" variant="outline" className="w-fit self-end" onClick={() => setIsPdf(true)}>
            <FileText className="h-4 w-4" aria-hidden="true" />
            মাসের হিসাব PDF
          </Button>
          <dl className="flex flex-col gap-1.5 rounded-xl bg-background p-3">
            <Line label="আগের মাস থেকে তহবিল" value={formatMoney(detail.opening)} />
            <Line label="এ মাসে উঠেছে" value={`+${formatMoney(detail.income)}`} tone="text-success" />
            <Line label="এ মাসে খরচ" value={`−${formatMoney(detail.expense)}`} tone="text-danger" />
            <div className="mt-1 border-t border-border pt-2">
              <Line label="মাস শেষে তহবিল" value={formatMoney(detail.closing)} strong />
            </div>
          </dl>

          {detail.check.ok ? (
            <p data-month-check="ok" className="flex items-center gap-2 text-sm font-semibold text-success">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              আগের তহবিল + উঠেছে − খরচ = মাস শেষের তহবিল · হিসাব মিলেছে
            </p>
          ) : (
            <p data-month-check="bad" className="flex items-center gap-2 text-sm font-semibold text-danger">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              হিসাব মেলেনি — অনুগ্রহ করে আমাদের জানান
            </p>
          )}

          {detail.changedAfterClose && (
            <p data-changed-after-close className="rounded-xl border border-warning/40 bg-warning-soft px-3 py-2.5 text-sm text-warning-foreground">
              {detail.snapshot.closing === detail.closing ? `তহবিল একই আছে (${formatMoney(detail.closing)}), তবে বন্ধের পরে টাকা কোথায় আছে সেটা বদলেছে` : `বন্ধের সময় তহবিল ছিল ${formatMoney(detail.snapshot.closing)}, এখন ${formatMoney(detail.closing)}`} — বন্ধের পরে {toBanglaNumber(detail.lateEntries)}টি যোগ বা বাতিল হয়েছে (নিচে চিহ্নসহ)।
            </p>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-border p-3">
              <p className="mb-2 text-sm font-semibold">মাস শেষে টাকা কোথায়</p>
              <dl data-month-places className="flex flex-col gap-1">
                {detail.places.map((place) => (
                  <Line key={place.key} label={placeLabel(place)} value={formatMoney(place.amount)} />
                ))}
              </dl>
            </div>
            <div className="rounded-xl border border-border p-3">
              <p className="mb-2 text-sm font-semibold">চাঁদা আদায়</p>
              <dl className="flex flex-col gap-1">
                <Line label="এ মাসের চাঁদা" value={formatMoney(detail.billed)} />
                <Line label="উঠেছে" value={formatMoney(detail.collectedForMonth)} />
                {detail.collectedLater > 0 && <Line label="এর মধ্যে পরের মাসে উঠেছে" value={formatMoney(detail.collectedLater)} />}
                <Line label="বাকি দোকান" value={`${toBanglaNumber(detail.unpaidShops)}টি`} />
              </dl>
            </div>
          </div>

          {detail.byCategory.length > 0 && (
            <div className="rounded-xl border border-border p-3">
              <p className="mb-2 text-sm font-semibold">খাত ধরে খরচ</p>
              <dl className="flex flex-col gap-1">
                {detail.byCategory.map(({ category, amount }) => (
                  <Line key={category} label={category} value={formatMoney(amount)} />
                ))}
              </dl>
            </div>
          )}

          <div className="rounded-xl border border-border p-3">
            <p className="mb-2 text-sm font-semibold">রসিদ ({toBanglaNumber(detail.receipts.length)}টি)</p>
            <ul className="flex max-h-60 flex-col gap-1 overflow-y-auto text-sm">
              {detail.receipts.map((receipt) => (
                <li key={receipt._id} className={cn("flex justify-between gap-3", receipt.status === "Void" && "text-muted line-through")}>
                  <span className="min-w-0">
                    {receipt.receiptNo} · {shopLabel(receipt.shopName, receipt.businessName)} · {receipt.collectorName}
                    {receipt.late && <span className="text-warning-foreground no-underline"> · বন্ধের পরে যোগ</span>}
                  </span>
                  <span className="shrink-0 tabular-nums">{formatMoney(receipt.amount)}</span>
                </li>
              ))}
            </ul>
          </div>

          {detail.transfers.length > 0 && (
            <div className="rounded-xl border border-border p-3">
              <p className="mb-2 text-sm font-semibold">টাকা সরানো ({toBanglaNumber(detail.transfers.length)}টি · তহবিল বদলায় না)</p>
              <ul className="flex max-h-48 flex-col gap-1 overflow-y-auto text-sm">
                {detail.transfers.map((transfer) => (
                  <li key={transfer._id} className={cn("flex justify-between gap-3", transfer.status === "Void" && "text-muted line-through")}>
                    <span className="min-w-0">
                      {transfer.from.name} → {transfer.to.name}
                      {transfer.late && <span className="text-warning-foreground no-underline"> · বন্ধের পরে যোগ</span>}
                    </span>
                    <span className="shrink-0 tabular-nums">{formatMoney(transfer.amount)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {detail.isClosed ? (
            <div className="flex flex-col gap-2 border-t border-border pt-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-center gap-2 text-sm text-muted">
                <Lock className="h-4 w-4" aria-hidden="true" />
                বন্ধ · {formatDate(detail.closedAt)} · {detail.closedByName}
              </p>
              {can("closeMonth") && isLatestClosed && (
                <Button size="sm" variant="outline" onClick={() => setIsReopenOpen(true)}>
                  <Unlock className="h-4 w-4" aria-hidden="true" />
                  আবার খুলুন
                </Button>
              )}
            </div>
          ) : (
            can("closeMonth") &&
            canClose && (
              <div className="flex flex-col gap-2 border-t border-border pt-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted">মিলিয়ে নিয়ে বন্ধ করুন। বন্ধের পরে এই মাসে লিখতে আলাদা অনুমতি আর কারণ লাগবে।</p>
                <Button isLoading={isClosing} onClick={handleClose}>
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  {monthName(month)} বন্ধ করুন
                </Button>
              </div>
            )
          )}

          {isReopenOpen && (
            <div data-reopen className="flex flex-col gap-2 rounded-xl border border-warning/40 bg-warning-soft p-3">
              <Textarea id="reopenReason" label="আবার খোলার কারণ" rows={2} value={reason} onChange={(e) => setReason(e.target.value)} />
              <div className="flex justify-end gap-2">
                <Button size="sm" variant="outline" onClick={() => setIsReopenOpen(false)}>
                  Cancel
                </Button>
                <Button size="sm" isLoading={isReopening} disabled={!reason.trim()} onClick={handleReopen}>
                  খুলুন
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
};

// তহবিল — মাসে মাসে; কোনটা খোলা, কোনটা বন্ধ, কোনটা বন্ধের পরে বদলেছে
const Months = ({ samity, can }) => {
  const { data, isLoading } = useGetSamityMonthsQuery(samity._id);
  const [openMonth, setOpenMonth] = useState(null);
  const [isYearPdf, setIsYearPdf] = useState(false);
  const rows = data?.data?.rows ?? [];
  const latestClosed = rows.find(({ isClosed }) => isClosed)?.month;
  // ক্রমে বন্ধ — সবচেয়ে পুরনো খোলা মাসটাই বন্ধ করা যায়
  const oldestOpen = [...rows].reverse().find(({ isClosed, month }) => !isClosed && month < rows[0]?.month)?.month;

  if (isLoading) return <Skeleton className="h-64 w-full rounded-2xl" />;

  return (
    <>
      <Button size="sm" variant="outline" className="w-fit self-end" onClick={() => setIsYearPdf(true)}>
        <FileText className="h-4 w-4" aria-hidden="true" />
        বছরের হিসাব PDF
      </Button>
      {isYearPdf && <YearReportModal samity={samity} onClose={() => setIsYearPdf(false)} />}
      <Card flush className="overflow-hidden">
        <div className="hidden border-b border-border bg-background px-4 py-2 text-xs font-medium text-muted md:grid md:grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(0,1fr))_minmax(0,1.2fr)_20px] md:gap-3">
          <span>মাস</span>
          <span className="text-right">আগের তহবিল</span>
          <span className="text-right">উঠেছে</span>
          <span className="text-right">খরচ</span>
          <span className="text-right">মাস শেষে</span>
          <span>অবস্থা</span>
          <span />
        </div>
        <ul data-fund-months className="divide-y divide-border">
          {rows.map((row) => {
            const percent = percentOf(row);
            return (
              <li key={row.month}>
                <button
                  type="button"
                  data-fund-month={row.month}
                  onClick={() => setOpenMonth(row.month)}
                  className="flex w-full flex-col gap-1 px-4 py-3 text-left hover:bg-background md:grid md:grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(0,1fr))_minmax(0,1.2fr)_20px] md:items-center md:gap-3"
                >
                  <span className="text-sm font-semibold">
                    {monthName(row.month)}
                    {percent !== null && <span className="block text-xs font-normal text-muted">আদায় {toBanglaNumber(percent)}%</span>}
                  </span>
                  <span className="text-xs text-muted md:text-right md:text-sm md:text-foreground">
                    <span className="md:hidden">আগের তহবিল </span>
                    {formatMoney(row.opening)}
                  </span>
                  <span className="text-sm text-success md:text-right">+{formatMoney(row.income)}</span>
                  <span className="text-sm text-danger md:text-right">−{formatMoney(row.expense)}</span>
                  <span className="text-sm font-bold md:text-right">{formatMoney(row.closing)}</span>
                  <span className="flex flex-wrap gap-1">
                    {row.isClosed ? <Badge variant="success">বন্ধ</Badge> : <Badge variant={row.closeDue ? "warning" : "primary"}>{row.closeDue ? "বন্ধ বাকি" : "খোলা"}</Badge>}
                    {row.changedAfterClose && <Badge variant="warning">বন্ধের পরে বদলেছে</Badge>}
                  </span>
                  <ChevronRight className="hidden h-4 w-4 text-muted md:block" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      </Card>
      <p className="text-xs text-muted">
        তহবিল গোনা হয় টাকা হাতে পাওয়ার তারিখে; চাঁদার আদায় গোনা হয় বিলের মাস ধরে। হিসাব বন্ধের মনে করানো:{" "}
        {samity.closeDay ? `পরের মাসের ${toBanglaNumber(samity.closeDay)} তারিখে` : "মাস শেষ হলেই"}।
      </p>
      {openMonth && (
        <MonthDetail samity={samity} can={can} month={openMonth} canClose={openMonth === oldestOpen} isLatestClosed={openMonth === latestClosed} onClose={() => setOpenMonth(null)} />
      )}
    </>
  );
};

// একটা জায়গার খাতা — মাসের শুরুর ব্যালান্স, প্রতিটা লেনদেন, চলতি ব্যালান্স
const PlaceLedger = ({ samity, place }) => {
  const [month, setMonth] = useState(thisMonth());
  const { data, isFetching } = useGetSamityPlaceLedgerQuery({ id: samity._id, place: place.key, month });
  const book = data?.data;
  const Icon = PLACE_ICON[place.type === "Hand" ? "Hand" : place.kind] ?? Landmark;

  return (
    <Card flush data-place-ledger className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
        <h2 className="flex min-w-0 items-center gap-2 text-base font-bold">
          <Icon className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <span className="min-w-0 wrap-break-word">{placeLabel(place)}</span>
          {place.type === "Account" && <span className="text-xs font-normal text-muted">{accountKindLabel(place.kind)}{place.number ? ` · ${place.number}` : ""}</span>}
        </h2>
        <MonthPicker id="ledgerMonth" samity={samity} month={month} onChange={setMonth} />
      </div>
      {!book || (isFetching && book.month !== month) ? (
        <Skeleton className="m-4 h-40 rounded-xl" />
      ) : (
        <>
          <div className="flex items-center justify-between gap-3 bg-background px-4 py-2 text-sm">
            <span>{monthName(month)} শুরুতে</span>
            <span className="font-semibold tabular-nums">{formatMoney(book.opening)}</span>
          </div>
          {book.rows.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-muted">এই মাসে কোনো লেনদেন নেই।</p>
          ) : (
            <ul className="divide-y divide-border">
              {book.rows.map((row) => (
                <li key={`${row.kind}-${row._id}`} data-ledger-row={row.kind} className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-0.5 px-4 py-2.5 sm:grid-cols-[minmax(0,1fr)_7rem_7rem]">
                  <span className="min-w-0 text-sm">
                    <span className="block wrap-break-word">{row.text.replace(/\d{4}-\d{2}/g, monthName)}</span>
                    <span className="block text-xs text-muted">
                      {formatDate(row.at)} · {row.by}
                      {row.ref ? ` · ${row.ref}` : ""}
                      {row.trxId ? ` · ${row.trxId}` : ""}
                      {row.late && <span className="text-warning-foreground"> · বন্ধের পরে যোগ</span>}
                    </span>
                  </span>
                  <span className={cn("text-right text-sm font-semibold tabular-nums", row.in ? "text-success" : "text-danger")}>{row.in ? `+${formatMoney(row.in)}` : `−${formatMoney(row.out)}`}</span>
                  <span className="col-span-2 text-right text-xs text-muted tabular-nums sm:col-span-1 sm:text-sm">
                    <span className="sm:hidden">ব্যালান্স </span>
                    {formatMoney(row.balance)}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-primary-soft px-4 py-2.5 text-sm font-bold text-primary">
            <span>
              {monthName(month)} শেষে <span className="font-normal">(+{formatMoney(book.totalIn)} · −{formatMoney(book.totalOut)})</span>
            </span>
            <span data-ledger-closing className="tabular-nums">{formatMoney(book.closing)}</span>
          </div>
        </>
      )}
    </Card>
  );
};

// টাকা কোথায় — প্রতিটা জায়গার এখনকার ব্যালান্স; একটা বাছলে তার খাতা
const Places = ({ samity, initialPlace }) => {
  const { data, isLoading } = useGetSamityOverviewQuery(samity._id);
  const places = data?.data?.places ?? [];
  const [selected, setSelected] = useState(initialPlace);
  const place = places.find(({ key }) => key === selected) ?? places[0];

  if (isLoading) return <Skeleton className="h-64 w-full rounded-2xl" />;
  if (places.length === 0) return <EmptyState icon={Wallet} title="এখনো কোথাও টাকা নেই" description="চাঁদা নিলে বা শুরুর তহবিল লিখলে এখানে দেখাবে।" />;

  return (
    <div className="grid gap-4 lg:grid-cols-[18rem_minmax(0,1fr)]">
      <Card flush className="h-fit overflow-hidden">
        <ul data-places className="divide-y divide-border">
          {places.map((item) => {
            const Icon = PLACE_ICON[item.type === "Hand" ? "Hand" : item.kind] ?? Landmark;
            const isActive = item.key === place?.key;
            return (
              <li key={item.key}>
                <button type="button" data-place-pick={item.name} aria-pressed={isActive} onClick={() => setSelected(item.key)} className={cn("flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm", isActive ? "bg-primary-soft text-primary" : "hover:bg-background")}>
                  <span className="flex min-w-0 items-center gap-2">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="min-w-0 wrap-break-word">
                      {placeLabel(item)}
                      {item.type === "Hand" && !item.isActive && <span className="text-muted"> (কমিটিতে নেই)</span>}
                    </span>
                  </span>
                  <span className={cn("shrink-0 font-semibold tabular-nums", item.amount < 0 && "text-danger")}>{formatMoney(item.amount)}</span>
                </button>
              </li>
            );
          })}
          <li className="flex items-center justify-between gap-3 bg-background px-4 py-2.5 text-sm font-bold">
            <span>মোট তহবিল</span>
            <span className="tabular-nums">{formatMoney(data.data.fund)}</span>
          </li>
        </ul>
      </Card>
      {place && <PlaceLedger key={place.key} samity={samity} place={place} />}
    </div>
  );
};

// টাকা সরানো — মাস ধরে; জমা, তোলা, হাত বদল; বাতিল হলে কাটা দাগ
const Transfers = ({ samity, can }) => {
  const [month, setMonth] = useState(thisMonth());
  const [isMoving, setIsMoving] = useState(false);
  const [voiding, setVoiding] = useState(null);
  const { data, isLoading } = useGetSamityTransfersQuery({ id: samity._id, month });
  const [voidTransfer, { isLoading: isVoiding }] = useVoidSamityTransferMutation();
  const transfers = data?.data ?? [];

  const handleVoid = async (reason) => {
    try {
      await voidTransfer({ id: samity._id, transferId: voiding._id, reason }).unwrap();
      toast.success("বাতিল হয়েছে");
      setVoiding(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "বাতিল হয়নি।"));
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <MonthPicker id="transferMonth" samity={samity} month={month} onChange={setMonth} />
        {can("bank") && (
          <Button size="sm" onClick={() => setIsMoving(true)}>
            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            টাকা সরান
          </Button>
        )}
      </div>
      {isLoading ? (
        <Skeleton className="h-48 w-full rounded-2xl" />
      ) : (
        <Card flush className="overflow-hidden">
          {transfers.length === 0 ? (
            <EmptyState icon={ArrowLeftRight} title="এই মাসে টাকা সরানো হয়নি" description="ব্যাংকে জমা, তোলা বা হাত বদল করলে এখানে দেখাবে।" />
          ) : (
            <ul data-samity-transfers className="divide-y divide-border">
              {transfers.map((transfer) => {
                const isVoid = transfer.status === "Void";
                return (
                  <li key={transfer._id} data-samity-transfer={`${transfer.from.name}>${transfer.to.name}`} className="flex flex-col gap-1 px-4 py-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className={cn("flex min-w-0 flex-wrap items-center gap-1.5 text-sm", isVoid ? "text-muted line-through" : "font-semibold")}>
                        <Badge variant="info">{transferKind(transfer)}</Badge>
                        {transfer.from.name}
                        <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {transfer.to.name}
                      </span>
                      <span className="flex items-center gap-2">
                        <span className={cn("text-sm tabular-nums", isVoid ? "text-muted line-through" : "font-semibold")}>{formatMoney(transfer.amount)}</span>
                        {isVoid && <Badge variant="danger">বাতিল</Badge>}
                        {transfer.late && <Badge variant="warning">বন্ধের পরে যোগ</Badge>}
                        {!isVoid && can("bank") && (
                          <Button size="sm" variant="ghost" onClick={() => setVoiding(transfer)}>
                            বাতিল
                          </Button>
                        )}
                      </span>
                    </div>
                    <p className="text-xs text-muted">
                      {formatDate(transfer.movedAt)} · লিখেছেন {transfer.byName}
                      {transfer.trxId ? ` · ${transfer.trxId}` : ""}
                      {transfer.note ? ` · ${transfer.note}` : ""}
                    </p>
                    {transfer.late && <p className="text-xs text-warning-foreground">বন্ধের পরে যোগ · {transfer.late.byName} · কারণ: {transfer.late.reason}</p>}
                    {isVoid && <p className="text-xs text-danger">বাতিল করেছেন {transfer.voidedByName} · কারণ: {transfer.voidReason}</p>}
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      )}
      {isMoving && <TransferModal samity={samity} can={can} onClose={() => setIsMoving(false)} />}
      {voiding && <VoidModal title="টাকা সরানো বাতিল" description="মুছে যাবে না — বাতিল দাগ পড়বে, আর টাকা আগের জায়গায় ফিরে যাবে।" isLoading={isVoiding} onConfirm={handleVoid} onClose={() => setVoiding(null)} />}
    </div>
  );
};

const Fund = ({ samity, can }) => {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState(TABS.some(({ value }) => value === searchParams.get("tab")) ? searchParams.get("tab") : "months");
  return (
    <div className="flex flex-col gap-4">
      <Tabs label="Fund sections" tabs={TABS} active={tab} onChange={setTab} />
      {tab === "months" && <Months samity={samity} can={can} />}
      {tab === "places" && <Places samity={samity} initialPlace={searchParams.get("place")} />}
      {tab === "transfers" && <Transfers samity={samity} can={can} />}
    </div>
  );
};

const SamityFundPage = () => (
  <Suspense>
    <SamityShell title="তহবিল">{(samity, can) => <Fund samity={samity} can={can} />}</SamityShell>
  </Suspense>
);

export default SamityFundPage;
