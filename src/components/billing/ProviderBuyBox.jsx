"use client";

import { useState } from "react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import SegmentedControl from "@/components/ui/SegmentedControl";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/formatMoney";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useStartCheckoutMutation } from "@/redux/features/billing/billingApi";

// সেবাদাতার package — engineer English, গাড়ি আর মিস্ত্রি বাংলা
export const BILLING_TEXT = {
  en: {
    durations: { 1: "1 month", 3: "3 months", 6: "6 months", 12: "12 months" },
    plans: { launch: "Launch gift — everything free", trial: "Free Trial", free: "Free", pro: "Pro", business: "Business" },
    get: (name) => `Get ${name}`,
    renew: (name) => `Renew ${name}`,
    perMonth: (amount) => `${amount} / month`,
    save: (amount) => `Save ${amount}`,
    pay: (amount) => `Pay ${amount} with bKash`,
    opening: "Opening bKash…",
    notLive: "Payments aren't live yet — buying opens soon.",
    daysLeft: (days, date) => `${days} days left · ends ${date}`,
    activeUntil: (date, days) => `Active until ${date} · ${days} days left`,
    trialEnded: "Your trial has ended — you're on Free now.",
    proEnded: (date) => `Your plan ended on ${date} — you're on Free now.`,
    notStarted: "Your 30-day trial starts when you finish your profile.",
    fail: "Couldn't start the payment. Please try again.",
    dateLocale: "en-GB",
  },
  bn: {
    durations: { 1: "১ মাস", 3: "৩ মাস", 6: "৬ মাস", 12: "১২ মাস" },
    plans: { launch: "চালুর উপহার — সব ফ্রি", trial: "ফ্রি Trial", free: "Free", pro: "Pro", business: "Business" },
    get: (name) => `${name} নিন`,
    renew: (name) => `আবার ${name} নিন`,
    perMonth: (amount) => `মাসে ${amount}`,
    save: (amount) => `${amount} বাঁচে`,
    pay: (amount) => `bKash এ ${amount} দিন`,
    opening: "bKash খুলছে…",
    notLive: "Payment এখনো চালু হয়নি — শিগগিরই কেনা যাবে।",
    daysLeft: (days, date) => `আর ${days} দিন · শেষ ${date}`,
    activeUntil: (date, days) => `${date} পর্যন্ত চালু · আর ${days} দিন`,
    trialEnded: "Trial শেষ — এখন Free তে আছেন।",
    proEnded: (date) => `${date} এ package শেষ হয়েছে — এখন Free তে আছেন।`,
    notStarted: "profile শেষ করলে ৩০ দিনের Trial শুরু হবে।",
    fail: "Payment শুরু হয়নি। আবার চেষ্টা করুন।",
    dateLocale: "bn-BD",
  },
};

const num = (lang, value) => (lang === "bn" ? toBanglaNumber(value) : String(value));
const money = (lang, amount) => (lang === "bn" ? toBanglaNumber(formatMoney(amount)) : formatMoney(amount));

// এখনকার package এর এক লাইন — কত দিন বাকি
export const billingStatus = (view, lang) => {
  const text = BILLING_TEXT[lang];
  if (!view?.live) return null;
  const date = (value) => new Date(value).toLocaleDateString(text.dateLocale, { day: "numeric", month: "short", year: "numeric" });
  if (view.plan === "trial") return view.trialStarted ? text.daysLeft(num(lang, view.daysLeft), date(view.endsAt)) : text.notStarted;
  if (view.plan === "pro" || view.plan === "business") return text.activeUntil(date(view.endsAt), num(lang, view.daysLeft));
  return view.paidUntil ? text.proEnded(date(view.paidUntil)) : text.trialEnded;
};

// Pro বা Business নেওয়া — কত দিনের জন্য, তারপর bKash
const ProviderBuyBox = ({ product, planKey, price, lang, isLive, isRenew }) => {
  const text = BILLING_TEXT[lang];
  const [months, setMonths] = useState(12);
  const [startCheckout, { isLoading }] = useStartCheckoutMutation();
  const total = price[months];
  const save = price[1] * months - total;
  const name = text.plans[planKey];
  const labelToMonths = (label) => Number(Object.entries(text.durations).find(([, value]) => value === label)[0]);

  const pay = async () => {
    try {
      const { data } = await startCheckout({ product, plan: planKey, months }).unwrap();
      window.location.assign(data.bkashURL);
    } catch (err) {
      toast.error(getErrorMessage(err, text.fail));
    }
  };

  return (
    <div data-provider-buy={planKey} lang={lang} className="flex min-w-0 flex-col gap-3 rounded-xl border border-border bg-canvas p-4">
      <p className="text-sm font-bold">{isRenew ? text.renew(name) : text.get(name)}</p>
      <SegmentedControl label={name} options={Object.values(text.durations)} value={text.durations[months]} onChange={(label) => setMonths(labelToMonths(label))} />
      <p className="text-sm text-muted">
        {text.perMonth(money(lang, Math.round(total / months)))}
        {save > 0 && ` · ${text.save(money(lang, save))}`}
      </p>
      {!isLive && <p className="text-xs font-medium text-primary">{text.notLive}</p>}
      <Button data-pay-provider disabled={!isLive || isLoading} onClick={pay} className={cn(!isLive && "opacity-60")}>
        {isLoading ? text.opening : text.pay(money(lang, total))}
      </Button>
    </div>
  );
};

export default ProviderBuyBox;
