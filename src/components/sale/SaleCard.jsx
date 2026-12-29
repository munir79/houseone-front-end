import Image from "next/image";
import Link from "next/link";
import { Building2, Camera, Home, LandPlot, MapPin, Store } from "lucide-react";
import TimeAgo from "@/components/toLet/TimeAgo";
import { cloudinaryLoader } from "@/lib/cloudinaryLoader";
import { SALE_TYPES, labelOfSale, saleFacts, salePath, salePlaceText, salePriceText } from "@/lib/saleOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

export const TYPE_ICONS = { land: LandPlot, flat: Home, building: Building2, shop: Store };
const distanceBn = (meters) => (meters < 1000 ? `${toBanglaNumber(meters)} মিটার দূরে` : `${toBanglaNumber(Number((meters / 1000).toFixed(1)))} কিমি দূরে`);

// তালিকার একটি পোস্ট — ছবি (বা ধরনের চিহ্ন), দাম, ধরন, এলাকা, মাপ
const SaleCard = ({ post, priority = false }) => {
  const Icon = TYPE_ICONS[post.type] ?? Home;
  const facts = saleFacts(post).slice(0, 3);
  return (
    <Link
      href={salePath(post.code)}
      data-sale-card={post.code}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-card transition-shadow hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <div className="relative aspect-[4/3] bg-primary-soft">
        {post.cover ? (
          <Image loader={cloudinaryLoader} src={post.cover} alt={post.title} fill priority={priority} sizes="(min-width: 1280px) 300px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-300 group-hover:scale-105" />
        ) : (
          <Icon className="absolute inset-0 m-auto h-10 w-10 text-primary/50" aria-hidden="true" />
        )}
        <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-surface/95 px-2.5 py-1 text-xs font-semibold text-foreground shadow-card">
          <Icon className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          {labelOfSale(SALE_TYPES, post.type, "bn")}
        </span>
        {post.photoCount > 1 && (
          <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full bg-sidebar/80 px-2 py-0.5 text-xs text-sidebar-foreground">
            <Camera className="h-3.5 w-3.5" aria-hidden="true" />
            {toBanglaNumber(post.photoCount)}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3.5">
        <p className="text-lg font-bold text-primary">
          {salePriceText(post)}
          {post.negotiable && post.price ? <span className="ml-1.5 text-xs font-medium text-muted">আলোচনা সাপেক্ষে</span> : null}
        </p>
        <h3 className="line-clamp-2 text-sm font-semibold wrap-break-word">{post.title}</h3>
        <p className="flex items-center gap-1 text-sm text-muted">
          <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="min-w-0 truncate">{salePlaceText(post)}</span>
        </p>
        {facts.length > 0 && <p className="text-xs text-muted">{facts.join(" · ")}</p>}
        <p className="mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 pt-1 text-xs text-muted">
          <span>{post.distance != null ? distanceBn(post.distance) : ""}</span>
          {post.createdAt && <TimeAgo date={post.createdAt} className="shrink-0" />}
        </p>
      </div>
    </Link>
  );
};

export default SaleCard;
