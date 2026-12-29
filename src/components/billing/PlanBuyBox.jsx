"use client";

import { useState } from "react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import SegmentedControl from "@/components/ui/SegmentedControl";
import { formatMoney } from "@/lib/formatMoney";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { useStartCheckoutMutation } from "@/redux/features/billing/billingApi";

export const DURATION_LABELS = { 1: "1 month", 3: "3 months", 6: "6 months", 12: "12 months" };
const labelToMonths = (label) => Number(Object.entries(DURATION_LABELS).find(([, value]) => value === label)[0]);

const NumberBox = ({ id, label, value, min, onChange }) => (
  <label htmlFor={id} className="flex items-center gap-3 text-sm font-semibold">
    {label}
    <input
      id={id}
      type="number"
      inputMode="numeric"
      min={min}
      max={200}
      value={value}
      onChange={(event) => onChange(Math.min(200, Math.max(min, Number(event.target.value) || min)))}
      className="h-10 w-24 rounded-md border border-input bg-surface px-3 text-base shadow-input focus:ring-3 focus:ring-primary/15 focus:outline-none"
    />
  </label>
);

// bKash এ পাঠানো — টাকার অঙ্ক server আবার হিসাব করে, এখানে শুধু দেখানো
const usePay = () => {
  const [startCheckout, { isLoading }] = useStartCheckoutMutation();
  const pay = async (body) => {
    try {
      const { data } = await startCheckout(body).unwrap();
      window.location.assign(data.bkashURL);
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't start the payment. Please try again."));
    }
  };
  return { pay, isLoading };
};

// Pro নেওয়া বা আবার নেওয়া — কত দিনের জন্য, কয়টা বাড়ি; ৫টার পরে প্রতিটার বাড়তি দাম
export const ProBuyBox = ({ product, pro, words, current, isRenew, isLive }) => {
  const [months, setMonths] = useState(12);
  const [places, setPlaces] = useState(Math.max(pro.places, current));
  const { pay, isLoading } = usePay();
  const extra = Math.max(0, places - pro.places);
  const total = pro.price[months] + extra * pro.extraPrice[months];
  const save = pro.price[1] * months - pro.price[months];

  return (
    <div data-pro-buy={product} className="flex min-w-0 flex-col gap-3 rounded-xl border border-border bg-canvas p-4">
      <p className="text-sm font-bold">{isRenew ? "Renew Pro" : "Get Pro"}</p>
      <SegmentedControl label="Pay for" options={Object.values(DURATION_LABELS)} value={DURATION_LABELS[months]} onChange={(label) => setMonths(labelToMonths(label))} />
      <NumberBox id={`places-${product}`} label={words.Places} value={places} min={1} onChange={setPlaces} />
      <div className="text-sm">
        <p className="text-muted">
          Pro {formatMoney(pro.price[months])} ({pro.places} {words.places} included)
          {extra > 0 && ` + ${extra} extra × ${formatMoney(pro.extraPrice[months])}`}
          {save > 0 && ` · Save ${formatMoney(save)}`}
        </p>
      </div>
      <Button data-pay-pro disabled={!isLive || isLoading} onClick={() => pay({ product, plan: "pro", months, extraPlaces: extra })}>
        {isLoading ? "Opening bKash…" : `Pay ${formatMoney(total)} with bKash`}
      </Button>
    </div>
  );
};

// Pro চালু থাকলে শুধু বাড়তি বাড়ি — package এর মতো মাস ধরে, আজ থেকে চালু
export const ExtraBuyBox = ({ product, pro, words, isLive }) => {
  const [months, setMonths] = useState(1);
  const [count, setCount] = useState(1);
  const { pay, isLoading } = usePay();
  const total = pro.extraPrice[months] * count;
  const ends = new Date();
  ends.setMonth(ends.getMonth() + months);

  return (
    <div data-extra-buy={product} className="flex min-w-0 flex-col gap-3 rounded-xl border border-border bg-canvas p-4">
      <p className="text-sm font-bold">Add more {words.places}</p>
      <SegmentedControl label="Pay for" options={Object.values(DURATION_LABELS)} value={DURATION_LABELS[months]} onChange={(label) => setMonths(labelToMonths(label))} />
      <NumberBox id={`extra-${product}`} label={`Extra ${words.places}`} value={count} min={1} onChange={setCount} />
      <p className="text-sm text-muted">
        {count} × {formatMoney(pro.extraPrice[months])} · starts today, ends {ends.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
      </p>
      <Button data-pay-extra variant="secondary" disabled={!isLive || isLoading} onClick={() => pay({ product, plan: "extra", months, extraPlaces: count })}>
        {isLoading ? "Opening bKash…" : `Pay ${formatMoney(total)} with bKash`}
      </Button>
    </div>
  );
};
