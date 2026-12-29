import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpDown, Bath, BedDouble, Building2, Car, CheckCircle2, Clock, DoorOpen, Eye, Layers, MapPin, Ruler, Store, Wallet } from "lucide-react";
import SaleCard, { TYPE_ICONS } from "@/components/sale/SaleCard";
import { SaleContactPanel, SaleReportButton, SaleShareButton, SaleViewTracker } from "@/components/sale/SaleDetailParts";
import { ListingGallery } from "@/components/toLet/ListingDetailParts";
import TimeAgo from "@/components/toLet/TimeAgo";
import LinkButton from "@/components/ui/LinkButton";
import { formatMoney } from "@/lib/formatMoney";
import { croppedPhoto } from "@/lib/listingOptions";
import { fetchSale, fetchSales } from "@/lib/publicSale";
import { LAND_UNITS, SALE_TYPES, floorTextBn, labelOfSale, salePlaceText, salePriceText, saleShareText } from "@/lib/saleOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

const MAP_SPAN = 0.008;
const SIMILAR_COUNT = 4;
const PAPERS = [
  ["dolil", "দলিল প্রস্তুত"],
  ["khatian", "খতিয়ান প্রস্তুত"],
  ["namjari", "নামজারি হয়েছে"],
];

// Metadata ও পাতা একই অনুরোধে — একবারই আনা হয়
const getPost = cache(async (code) => fetchSale(code).catch(() => null));

export async function generateMetadata({ params }) {
  const { code } = await params;
  const post = await getPost(code);
  if (!post) return { title: "কেনা-বেচা" };
  const title = saleShareText(post);
  if (!post.isLive) return { title, robots: { index: false } };
  const description = [post.description, "মালিকের সাথে সরাসরি কল বা WhatsApp · কোনো কমিশন নেই"].filter(Boolean).join(" · ").slice(0, 200);
  const cover = post.photos?.[0]?.url;
  return {
    title,
    description,
    alternates: { canonical: `/buy-sell/${post.code}` },
    openGraph: { title, description, type: "website", url: `/buy-sell/${post.code}`, ...(cover ? { images: [{ url: croppedPhoto(cover, 1200, 630), width: 1200, height: 630 }] } : {}) },
    twitter: { card: cover ? "summary_large_image" : "summary", title, description },
  };
}

// আনুমানিক এলাকা — ঠিক বিন্দু নয়; ম্যাপ নিচে গেলে তবেই load
const AreaMap = ({ point }) => {
  const [lng, lat] = point.coordinates;
  const bbox = [lng - MAP_SPAN, lat - MAP_SPAN * 0.7, lng + MAP_SPAN, lat + MAP_SPAN * 0.7].map((value) => value.toFixed(5)).join(",");
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-base font-bold">আনুমানিক এলাকা</h2>
      <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-border bg-primary-soft sm:aspect-[21/9]">
        <iframe title="আনুমানিক এলাকা" src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik`} loading="lazy" className="absolute inset-0 h-full w-full border-0" referrerPolicy="no-referrer" />
        <span className="pointer-events-none absolute top-1/2 left-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary bg-primary/15" aria-hidden="true" />
      </div>
      <p className="text-xs text-muted">ঠিক ঠিকানা মালিক ফোনে জানাবেন।</p>
    </section>
  );
};

const moreQuery = (post) => new URLSearchParams({ ...(post.kind === "buy" ? { kind: "buy" } : {}), type: post.type, district: post.district }).toString();

// মেয়াদ শেষ — একই জেলার একই ধরনের আরও পোস্টের পথ
const Closed = ({ post }) => (
  <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-3 px-4 py-16 text-center">
    <h1 className="text-xl font-bold">এই পোস্টটি আর চালু নেই</h1>
    <p className="text-sm text-muted">{post.district}-এ এরকম আরও পোস্ট দেখুন।</p>
    <div className="flex flex-col gap-2 sm:flex-row">
      <LinkButton href={`/buy-sell?${moreQuery(post)}`}>{post.district}-এ আরও দেখুন</LinkButton>
      <LinkButton href="/buy-sell" variant="outline">
        সব পোস্ট
      </LinkButton>
    </div>
  </div>
);

export default async function SalePostPage({ params }) {
  const { code } = await params;
  const post = await getPost(code);
  if (!post) notFound();
  if (!post.isLive && !post.isSold) return <Closed post={post} />;

  const TypeIcon = TYPE_ICONS[post.type] ?? Building2;
  const similar = await fetchSales(moreQuery(post))
    .then(({ data }) => data.filter((item) => item.code !== post.code).slice(0, SIMILAR_COUNT))
    .catch(() => []);
  const facts = [
    { icon: TypeIcon, label: "ধরন", value: labelOfSale(SALE_TYPES, post.type, "bn") },
    post.landSize && { icon: Ruler, label: "জমি", value: `${toBanglaNumber(post.landSize)} ${labelOfSale(LAND_UNITS, post.landUnit, "bn")}` },
    post.roadFeet && { icon: ArrowUpDown, label: "সামনের রাস্তা", value: `${toBanglaNumber(post.roadFeet)} ফুট` },
    post.sqft && { icon: Ruler, label: "মাপ", value: `${toBanglaNumber(post.sqft)} sqft` },
    post.beds && { icon: BedDouble, label: "রুম", value: toBanglaNumber(post.beds) },
    post.baths && { icon: Bath, label: "বাথরুম", value: toBanglaNumber(post.baths) },
    post.type !== "building" && floorTextBn(post.floor) && { icon: Layers, label: "তলা", value: floorTextBn(post.floor) },
    post.floors && { icon: Layers, label: "মোট তলা", value: toBanglaNumber(post.floors) },
    post.units && { icon: DoorOpen, label: "ইউনিট", value: toBanglaNumber(post.units) },
    post.rentIncome && { icon: Wallet, label: "মাসিক ভাড়া আয়", value: formatMoney(post.rentIncome) },
    post.marketName && { icon: Store, label: "মার্কেট", value: post.marketName },
    post.hasLift && { icon: ArrowUpDown, label: "লিফট", value: "আছে" },
    post.hasParking && { icon: Car, label: "গাড়ি পার্কিং", value: "আছে" },
  ].filter(Boolean);
  const papers = PAPERS.filter(([key]) => post.papers?.[key]);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 pt-4 pb-24 md:px-6 md:pt-6 lg:pb-10">
      {post.isLive && <SaleViewTracker code={post.code} />}
      <div className="flex items-center justify-between gap-2">
        <Link href={post.kind === "buy" ? "/buy-sell?kind=buy" : "/buy-sell"} className="inline-flex min-h-11 items-center gap-1 text-sm text-muted hover:text-foreground">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          সব পোস্ট
        </Link>
        {post.isLive && <SaleShareButton post={post} />}
      </div>

      {post.isSold && (
        <p data-sale-sold-banner className="flex items-center gap-2 rounded-2xl border border-info/30 bg-info-soft px-4 py-3 text-sm font-semibold text-info-foreground">
          <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
          এটি বিক্রি হয়ে গেছে। নিচে এরকম আরও পোস্ট দেখুন।
        </p>
      )}

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          {post.kind === "sell" && <ListingGallery photos={post.photos ?? []} title={post.title} />}

          <div className="flex flex-col gap-2">
            <p>
              <span className={post.kind === "buy" ? "rounded-full bg-info-soft px-3 py-1 text-xs font-bold text-info-foreground" : "rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-primary"}>{post.kind === "buy" ? "কিনতে চাই" : "বিক্রি হচ্ছে"}</span>
            </p>
            <h1 className="text-2xl font-bold tracking-tight wrap-break-word sm:text-3xl">{post.title}</h1>
            <p className="flex items-center gap-1.5 text-muted">
              <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
              {salePlaceText(post)}
            </p>
            <p data-sale-meta className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                <TimeAgo date={post.createdAt} prefix="দেওয়া হয়েছে " />
              </span>
              <span className="inline-flex items-center gap-1">
                <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
                মোট {toBanglaNumber(post.views ?? 0)} বার দেখা হয়েছে
              </span>
            </p>
            <p data-sale-price className="text-3xl font-bold text-primary">{salePriceText(post)}</p>
            {post.price ? (
              <p className="text-sm text-muted">
                {formatMoney(post.price)}
                {post.negotiable ? " · আলোচনা সাপেক্ষে" : " · দাম ঠিক"}
              </p>
            ) : null}
          </div>

          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {facts.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-2.5 rounded-xl border border-border bg-surface p-3">
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <div className="min-w-0">
                  <dt className="text-xs text-muted">{label}</dt>
                  <dd className="text-sm font-semibold wrap-break-word">{value}</dd>
                </div>
              </div>
            ))}
          </dl>

          {papers.length > 0 && (
            <section className="flex flex-col gap-2">
              <h2 className="text-base font-bold">কাগজপত্র</h2>
              <ul data-sale-papers className="flex flex-wrap gap-2">
                {papers.map(([key, label]) => (
                  <li key={key} className="inline-flex items-center gap-1 rounded-full bg-success-soft px-3 py-1 text-sm font-semibold text-success-foreground">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    {label}
                  </li>
                ))}
              </ul>
              <p className="text-xs text-muted">মালিকের দেওয়া তথ্য। কেনার আগে নিজে কাগজ যাচাই করুন।</p>
            </section>
          )}

          {post.description && (
            <section className="flex flex-col gap-2">
              <h2 className="text-base font-bold">বিস্তারিত</h2>
              <p className="text-sm leading-relaxed whitespace-pre-line wrap-break-word">{post.description}</p>
            </section>
          )}

          {post.point && <AreaMap point={post.point} />}
        </div>

        {post.isLive && (
          <aside className="flex w-full flex-col gap-3 lg:sticky lg:top-20 lg:w-80 lg:shrink-0">
            <SaleContactPanel post={post} />
            <SaleReportButton code={post.code} />
          </aside>
        )}
      </div>

      {similar.length > 0 && (
        <section className="flex flex-col gap-3 border-t border-border pt-6">
          <h2 className="text-lg font-bold">{post.district}-এ আরও</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {similar.map((item) => (
              <li key={item.code} className="flex min-w-0 [&>a]:min-w-0 [&>a]:flex-1">
                <SaleCard post={item} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
