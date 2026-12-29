"use client";

import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import LinkButton from "@/components/ui/LinkButton";
import Logo from "@/components/ui/Logo";
import Skeleton from "@/components/ui/Skeleton";
import { useAuthToken } from "@/hooks/useAuthToken";
import { formatMoney } from "@/lib/formatMoney";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useGetBillingPaymentQuery } from "@/redux/features/billing/billingApi";

// কোন package এর পরে কোথায় ফেরা — বাড়িওয়ালার "My Plan" পাতা, provider দের নিজের plan পাতা
const BACK_TO = { house: "/plan", market: "/plan", engineer: "/engineer/plan", vehicle: "/vehicle/plan", mistri: "/mistri/plan" };
const BANGLA = ["vehicle", "mistri"];

const TEXT = {
  en: {
    completed: "Payment successful",
    pending: "Checking your payment…",
    pendingHint: "This can take a minute. If money was taken, your plan starts automatically — you'll get a notification.",
    failed: "Payment failed",
    cancelled: "Payment cancelled",
    failHint: "No money was taken. You can try again.",
    amount: "Amount",
    invoice: "Receipt no.",
    trx: "bKash TrxID",
    until: "Active until",
    back: "Go to my plan",
    retry: "Try again",
    test: "Test payment (sandbox) — no real money",
  },
  bn: {
    completed: "টাকা দেওয়া সফল হয়েছে",
    pending: "আপনার payment যাচাই হচ্ছে…",
    pendingHint: "এক মিনিট লাগতে পারে। টাকা কাটা হয়ে থাকলে package নিজে থেকেই চালু হবে, notification পাবেন।",
    failed: "টাকা দেওয়া হয়নি",
    cancelled: "Payment বাতিল হয়েছে",
    failHint: "কোনো টাকা কাটা হয়নি। আবার চেষ্টা করতে পারেন।",
    amount: "টাকা",
    invoice: "রসিদ নম্বর",
    trx: "bKash TrxID",
    until: "চালু থাকবে",
    back: "আমার package এ যান",
    retry: "আবার চেষ্টা করুন",
    test: "পরীক্ষার payment (sandbox) — আসল টাকা নয়",
  },
};

const ICONS = { completed: CheckCircle2, pending: Clock, failed: XCircle, cancelled: XCircle };
const TONES = { completed: "bg-success-soft text-success-foreground", pending: "bg-warning-soft text-warning-foreground", failed: "bg-danger-soft text-danger", cancelled: "bg-primary-soft text-muted" };

const Row = ({ label, value }) => (
  <div className="flex items-center justify-between gap-3 py-2 text-sm">
    <span className="text-muted">{label}</span>
    <span className="font-semibold break-all">{value}</span>
  </div>
);

// bKash থেকে ফেরার পরে — server যাচাই করে এখানে পাঠায় (?invoice=…&status=…)
const Result = () => {
  const params = useSearchParams();
  const invoice = params.get("invoice");
  const token = useAuthToken();
  const { data, isLoading, refetch } = useGetBillingPaymentQuery(invoice, { skip: !invoice || !token });
  const payment = data?.data;
  const status = payment?.status ?? (["completed", "failed", "cancelled", "pending"].includes(params.get("status")) ? params.get("status") : "failed");
  const lang = BANGLA.includes(payment?.product) ? "bn" : "en";
  const text = TEXT[lang];
  const num = (value) => (lang === "bn" ? toBanglaNumber(value) : value);

  // অপেক্ষায় থাকলে প্রতি ৫ সেকেন্ডে আবার দেখা
  useEffect(() => {
    if (status !== "pending" || !payment) return undefined;
    const timer = setInterval(refetch, 5000);
    return () => clearInterval(timer);
  }, [status, payment, refetch]);

  if (isLoading) return <Skeleton className="h-72 w-full rounded-2xl" />;
  const Icon = ICONS[status];
  const back = BACK_TO[payment?.product] ?? "/";
  const until = payment?.paidUntil ? new Date(payment.paidUntil).toLocaleDateString(lang === "en" ? "en-GB" : "bn-BD", { day: "numeric", month: "long", year: "numeric" }) : null;

  return (
    <div data-payment-result={status} lang={lang} className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-6 shadow-card">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className={`flex h-14 w-14 items-center justify-center rounded-full ${TONES[status]}`}>
          <Icon className="h-7 w-7" aria-hidden="true" />
        </span>
        <h1 className="text-xl font-bold">{text[status]}</h1>
        {status === "pending" && <p className="text-sm text-muted">{text.pendingHint}</p>}
        {(status === "failed" || status === "cancelled") && <p className="text-sm text-muted">{text.failHint}</p>}
      </div>
      {payment && (
        <div className="divide-y divide-border rounded-xl bg-canvas px-4">
          <Row label={text.amount} value={num(formatMoney(payment.amount))} />
          <Row label={text.invoice} value={payment.invoice} />
          {payment.trxID && <Row label={text.trx} value={payment.trxID} />}
          {until && <Row label={text.until} value={until} />}
        </div>
      )}
      {payment?.mode === "sandbox" && <p className="rounded-lg bg-warning-soft px-3 py-2 text-center text-xs font-semibold text-warning-foreground">{text.test}</p>}
      <LinkButton href={back} variant={status === "completed" ? "primary" : "secondary"} fullWidth>
        {status === "completed" || status === "pending" ? text.back : text.retry}
      </LinkButton>
    </div>
  );
};

export default function PaymentResultPage() {
  return (
    <main className="flex min-h-screen flex-col items-center gap-6 bg-canvas px-4 py-10">
      <Logo />
      <div className="w-full max-w-md">
        <Suspense fallback={<Skeleton className="h-72 w-full rounded-2xl" />}>
          <Result />
        </Suspense>
      </div>
    </main>
  );
}
