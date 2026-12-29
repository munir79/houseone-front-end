"use client";

import { useRef, useState } from "react";
import { Download, ReceiptText } from "lucide-react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import Logo from "@/components/ui/Logo";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/formatMoney";
import { downloadPdf } from "@/lib/pdf";

const PRODUCT_NAMES = { house: "House", market: "Market", engineer: "Engineer", vehicle: "Vehicle", mistri: "Mistri" };
const STATUS = { completed: ["Paid", "bg-success-soft text-success-foreground"], failed: ["Failed", "bg-danger-soft text-danger-foreground"], cancelled: ["Cancelled", "bg-primary-soft text-muted"], pending: ["Checking", "bg-warning-soft text-warning-foreground"] };
const dateText = (value) => (value ? new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—");

// "House Pro · 3 months" বা "2 extra houses · 1 month"
export const paymentTitle = ({ product, plan, months, extraPlaces }) => {
  const span = `${months} month${months > 1 ? "s" : ""}`;
  if (plan === "extra") return `${extraPlaces} extra ${product === "market" ? "market" : "house"}${extraPlaces > 1 ? "s" : ""} · ${span}`;
  const extra = extraPlaces > 0 ? ` + ${extraPlaces} extra` : "";
  return `${PRODUCT_NAMES[product]} ${plan === "business" ? "Business" : "Pro"}${extra} · ${span}`;
};

const ReceiptRow = ({ label, value }) => (
  <div style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "8px 0", borderBottom: "1px solid #dfe8e3", fontSize: 14 }}>
    <span style={{ color: "#5b6b63" }}>{label}</span>
    <span style={{ fontWeight: 600 }}>{value}</span>
  </div>
);

// PDF এর জন্য রসিদ — পর্দার বাইরে বানিয়ে ছবি হয়
const Receipt = ({ payment, innerRef }) => (
  <div ref={innerRef} style={{ padding: 32, background: "#fff", color: "#0f1f18", fontFamily: "inherit" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
      <Logo />
      <div style={{ textAlign: "right" }}>
        <p style={{ fontSize: 20, fontWeight: 700 }}>Payment receipt</p>
        <p style={{ fontSize: 13, color: "#5b6b63" }}>{payment.invoice}</p>
      </div>
    </div>
    <ReceiptRow label="Package" value={paymentTitle(payment)} />
    <ReceiptRow label="Amount paid" value={formatMoney(payment.amount)} />
    <ReceiptRow label="Paid on" value={dateText(payment.completedAt)} />
    <ReceiptRow label="Active until" value={dateText(payment.paidUntil)} />
    <ReceiptRow label="Paid with" value={`bKash${payment.payerAccount ? ` · ${payment.payerAccount}` : ""}`} />
    <ReceiptRow label="bKash TrxID" value={payment.trxID ?? "—"} />
    <p style={{ marginTop: 20, fontSize: 12, color: "#5b6b63" }}>Price includes all charges. {payment.mode === "sandbox" ? "Test payment (sandbox) — no real money." : ""}</p>
  </div>
);

// payment এর ইতিহাস — সফলগুলোর রসিদ PDF
const PaymentHistory = ({ payments }) => {
  const receiptRef = useRef(null);
  const [printing, setPrinting] = useState(null);

  const download = async (payment) => {
    setPrinting(payment);
    try {
      // রসিদটা পর্দার বাইরে আঁকা হওয়া পর্যন্ত এক মুহূর্ত
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      await downloadPdf(receiptRef.current, `Grihox-${payment.invoice}.pdf`);
    } catch {
      toast.error("Couldn't make the PDF. Please try again.");
    } finally {
      setPrinting(null);
    }
  };

  return (
    <section data-payment-history className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5 shadow-card">
      <h2 className="text-lg font-bold">Payment history</h2>
      {payments.length === 0 ? (
        <EmptyState icon={ReceiptText} title="No payments yet" description="Your bKash payments and receipts will show here." />
      ) : (
        <ul className="divide-y divide-border">
          {payments.map((payment) => {
            const [label, tone] = STATUS[payment.status] ?? STATUS.pending;
            return (
              <li key={payment.invoice} data-payment-row={payment.invoice} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{paymentTitle(payment)}</p>
                  <p className="text-xs text-muted">
                    {dateText(payment.createdAt)} · {payment.invoice}
                    {payment.trxID && ` · TrxID ${payment.trxID}`}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold tabular-nums">{formatMoney(payment.amount)}</span>
                  <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", tone)}>{label}</span>
                  {payment.status === "completed" && (
                    <Button size="sm" variant="secondary" data-download-receipt disabled={Boolean(printing)} onClick={() => download(payment)}>
                      <Download className="h-4 w-4" aria-hidden="true" />
                      Receipt
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {printing && (
        <div aria-hidden="true" style={{ position: "fixed", left: -10000, top: 0, width: 760 }}>
          <Receipt payment={printing} innerRef={receiptRef} />
        </div>
      )}
    </section>
  );
};

export default PaymentHistory;
