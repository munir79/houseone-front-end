import PricingView from "@/components/pricing/PricingView";
import { readJson } from "@/lib/publicProvider";
import { PRICING_TABS } from "@/lib/pricingText";
import { PUBLIC_BILLING_PLANS } from "@/utils/url";

export const metadata = {
  title: "Pricing · Grihox",
  description: "House owners, market owners, engineers, vehicle owners and mistris — simple monthly plans with a free trial. Pay with bKash.",
  alternates: { canonical: "/pricing" },
};

// সব portal এর দাম — Server এ তৈরি, দাম backend থেকে (৫ মিনিট মনে রাখে)
export default async function PricingPage({ searchParams }) {
  const params = await searchParams;
  const initialTab = PRICING_TABS.some(({ key }) => key === params.for) ? params.for : "house";
  const plans = await readJson(await fetch(PUBLIC_BILLING_PLANS, { next: { revalidate: 300 } })).catch(() => null);
  return <PricingView plans={plans} initialTab={initialTab} />;
}
