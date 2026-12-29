import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { BadgeDollarSign } from "lucide-react";
import SaleResults from "@/components/sale/SaleResults";
import SaleSearch from "@/components/sale/SaleSearch";
import LinkButton from "@/components/ui/LinkButton";
import { cn } from "@/lib/cn";
import { fetchSales, saleQuery } from "@/lib/publicSale";
import { SALE_TYPES } from "@/lib/saleOptions";

const HERO_IMAGE = "/images/dashboard/dahsboard1.jpg";
const TABS = [
  { kind: "sell", label: "বিক্রি হচ্ছে", href: "/buy-sell" },
  { kind: "buy", label: "কিনতে চাই", href: "/buy-sell?kind=buy" },
];

const headingOf = (params) => {
  const type = SALE_TYPES.find(({ value }) => value === params.type);
  const what = type ? type.labelBn : "জমি, ফ্ল্যাট, বাড়ি ও দোকান";
  const where = [params.place, params.district].find((value) => typeof value === "string" && value.trim());
  const action = params.kind === "buy" ? "কিনতে চান যাঁরা" : "বিক্রি";
  if (params.kind === "buy") return where ? `${where.trim().slice(0, 60)}-এ ${what} ${action}` : `${what} ${action}`;
  return where ? `${where.trim().slice(0, 60)}-এ ${what} ${action}` : `${what} কেনা-বেচা`;
};

export async function generateMetadata({ searchParams }) {
  const params = await searchParams;
  const title = `কেনা-বেচা: ${headingOf(params)}`;
  const description = "বাংলাদেশে জমি, ফ্ল্যাট, পুরো বাড়ি ও দোকান কেনা-বেচা — মালিকের সাথে সরাসরি কল বা WhatsApp, কোনো কমিশন নেই।";
  return { title, description, alternates: { canonical: "/buy-sell" }, openGraph: { title, description, type: "website" } };
}

// কেনা-বেচার খোঁজার পাতা — Server এ তৈরি, তাই দ্রুত খোলে ও Google পড়তে পারে
export default async function BuySellPage({ searchParams }) {
  const params = await searchParams;
  const kind = params.kind === "buy" ? "buy" : "sell";
  const query = saleQuery(params);
  const initial = await fetchSales(query).catch(() => null);

  return (
    <>
      <section className="relative isolate bg-sidebar">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <Image src={HERO_IMAGE} alt="" fill priority sizes="100vw" className="object-cover object-center" />
          <div className="absolute inset-0 bg-linear-to-r from-sidebar/95 via-sidebar/75 to-sidebar/30" />
        </div>
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 md:px-6 md:py-16">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-sidebar-accent">কেনা-বেচা · কোনো কমিশন নেই</p>
            <h1 className="mt-2 text-3xl leading-tight font-bold tracking-tight text-sidebar-foreground sm:text-4xl">{headingOf(params)}</h1>
            <p className="mt-2 text-sm text-sidebar-foreground/90 sm:text-base">মালিকের নিজের পোস্ট — সরাসরি কল বা WhatsApp করুন, মাঝে কোনো দালাল নেই।</p>
          </div>
          <div role="tablist" aria-label="বিক্রি বা কেনা" className="flex w-fit gap-1 rounded-xl bg-sidebar-foreground/10 p-1">
            {TABS.map((tab) => (
              <Link
                key={tab.kind}
                href={tab.href}
                role="tab"
                aria-selected={tab.kind === kind}
                data-sale-tab={tab.kind}
                className={cn("flex min-h-10 items-center rounded-lg px-4 text-sm font-semibold transition-colors", tab.kind === kind ? "bg-accent text-accent-foreground" : "text-sidebar-foreground hover:bg-sidebar-foreground/10")}
              >
                {tab.label}
              </Link>
            ))}
          </div>
          <Suspense>
            <SaleSearch key={query} kind={kind} />
          </Suspense>
        </div>
      </section>

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 md:px-6 md:py-8">
        {initial ? (
          <Suspense>
            <SaleResults key={query} data={initial.data} meta={initial.meta} query={query} />
          </Suspense>
        ) : (
          <div className="rounded-2xl border border-border bg-surface px-4 py-10 text-center">
            <p className="font-semibold">পোস্ট আনা যায়নি</p>
            <p className="mt-1 text-sm text-muted">একটু পরে আবার চেষ্টা করুন।</p>
            <LinkButton href={query ? `/buy-sell?${query}` : "/buy-sell"} variant="outline" className="mt-4">
              আবার চেষ্টা করুন
            </LinkButton>
          </div>
        )}

        <div className="flex flex-col items-center gap-2 rounded-2xl border border-border bg-surface px-4 py-6 text-center">
          <p className="font-semibold">জমি, ফ্ল্যাট বা দোকান বিক্রি করবেন?</p>
          <p className="text-sm text-muted">Grihox-এ বাড়ি বা মার্কেটের মালিক হিসেবে খুলে পোস্ট দিন — কোনো কমিশন নেই।</p>
          <LinkButton href="/register?as=owner" variant="outline" size="sm" className="mt-1">
            <BadgeDollarSign className="h-4 w-4" aria-hidden="true" />
            পোস্ট দিন
          </LinkButton>
        </div>
      </div>
    </>
  );
}
