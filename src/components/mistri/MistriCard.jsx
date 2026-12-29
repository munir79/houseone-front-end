import Link from "next/link";
import { BadgeCheck, MapPin, Star } from "lucide-react";
import ProviderContact from "@/components/provider/ProviderContact";
import { formatMoney } from "@/lib/formatMoney";
import { mistriPath, workNames } from "@/lib/mistriOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

// নামের প্রথম অক্ষর — ছবি না থাকলে
export const MistriAvatar = ({ photo, name, size = "h-16 w-16 text-xl" }) =>
  photo ? (
    // Cloudinary র ছোট ছবি — নিচে গেলে তবেই load
    // eslint-disable-next-line @next/next/no-img-element
    <img src={photo} alt={name} loading="lazy" className={`${size} shrink-0 rounded-2xl object-cover`} />
  ) : (
    <span className={`${size} flex shrink-0 items-center justify-center rounded-2xl bg-primary-soft font-bold text-primary`} aria-hidden="true">
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );

// খোঁজার কার্ড — নাম, কাজ, কত দূরে, রেটিং, ভিজিট চার্জ; Call ও WhatsApp
const MistriCard = ({ mistri }) => (
  <article data-mistri-card={mistri.name} className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card">
    <Link href={mistriPath(mistri)} className="flex items-start gap-3">
      <MistriAvatar photo={mistri.photo} name={mistri.name} />
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-1.5">
          <span className="text-base font-bold wrap-break-word">{mistri.name}</span>
          {mistri.isVerified && <BadgeCheck className="h-4 w-4 shrink-0 text-success" aria-label="যাচাই করা" />}
        </span>
        <span className="block text-sm text-muted wrap-break-word">{workNames(mistri.workTypes)}</span>
        <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
          <span className="flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {mistri.distanceKm !== null && mistri.distanceKm !== undefined ? `${toBanglaNumber(mistri.distanceKm)} কিমি · ${mistri.areaName}` : `${mistri.areaName} ও আশেপাশে`}
          </span>
          <span className="flex items-center gap-1">
            <Star className="h-3.5 w-3.5 shrink-0 text-warning" aria-hidden="true" />
            {mistri.ratingCount ? `${toBanglaNumber(mistri.ratingAvg.toFixed(1))} (${toBanglaNumber(mistri.ratingCount)})` : "নতুন"}
          </span>
          {mistri.experienceYears ? <span>{toBanglaNumber(mistri.experienceYears)} বছরের অভিজ্ঞতা</span> : null}
        </span>
      </span>
    </Link>
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
      <span>{mistri.visitCharge !== null && mistri.visitCharge !== undefined ? `ভিজিট ${formatMoney(mistri.visitCharge)} থেকে` : "দাম ফোনে জানাবেন"}</span>
      {mistri.isBusy && <span className="rounded-full bg-warning-soft px-2.5 py-0.5 text-xs font-semibold text-warning-foreground">এখন ব্যস্ত</span>}
    </div>
    <ProviderContact code={mistri.code} name={mistri.name} compact requestHref={mistri.plan === "free" ? `/booking/mistri/new?to=${mistri.code}` : null} />
  </article>
);

export default MistriCard;
