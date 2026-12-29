import Link from "next/link";
import { BadgeCheck, Building2, FolderKanban, HardHat, MapPin, Star } from "lucide-react";
import { MistriAvatar } from "@/components/mistri/MistriCard";
import CompareButton from "@/components/compare/CompareButton";
import ProviderContact from "@/components/provider/ProviderContact";
import { areaText, engineerPath } from "@/lib/engineerOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

// খোঁজার কার্ড — নাম, কী কাজ, কোন জেলায়, কাজের ছোট ছবি, রেটিং; Call ও WhatsApp
const EngineerCard = ({ engineer }) => (
  <article data-engineer-card={engineer.name} className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card">
    <Link href={engineerPath(engineer)} className="flex flex-col gap-3">
      <span className="flex items-start gap-3">
        <MistriAvatar photo={engineer.photo} name={engineer.name} />
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-1.5">
            <span className="text-base font-bold wrap-break-word">{engineer.name}</span>
            {engineer.isVerified && <BadgeCheck className="h-4 w-4 shrink-0 text-success" aria-label="যাচাই করা" />}
          </span>
          <span className="flex items-center gap-1 text-xs text-muted">
            {engineer.kind === "company" ? <Building2 className="h-3.5 w-3.5" aria-hidden="true" /> : <HardHat className="h-3.5 w-3.5" aria-hidden="true" />}
            {engineer.kind === "company" ? "প্রতিষ্ঠান" : "একক"}
            {engineer.experienceYears ? ` · ${toBanglaNumber(engineer.experienceYears)} বছর` : ""}
          </span>
          <span className="mt-1.5 flex flex-wrap gap-1">
            {engineer.types.map(({ key, name }) => (
              <span key={key} className="rounded-md bg-primary-soft px-2 py-0.5 text-xs font-medium text-primary">
                {name}
              </span>
            ))}
          </span>
        </span>
      </span>
      {engineer.covers.length > 0 && (
        <span className="grid grid-cols-3 gap-1.5">
          {engineer.covers.map((url) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={url} src={url} alt="" loading="lazy" className="aspect-4/3 w-full rounded-lg object-cover" />
          ))}
        </span>
      )}
      <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
        <span className="flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {areaText(engineer)}
        </span>
        <span className="flex items-center gap-1">
          <FolderKanban className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {toBanglaNumber(engineer.projectCount)}টা প্রকল্প
        </span>
        <span className="flex items-center gap-1">
          <Star className="h-3.5 w-3.5 shrink-0 text-warning" aria-hidden="true" />
          {engineer.ratingCount ? `${toBanglaNumber(engineer.ratingAvg.toFixed(1))} (${toBanglaNumber(engineer.ratingCount)})` : "নতুন"}
        </span>
        {engineer.isBusy && <span className="rounded-full bg-warning-soft px-2 py-0.5 font-semibold text-warning-foreground">এখন ব্যস্ত</span>}
      </span>
    </Link>
    <ProviderContact kind="engineer" code={engineer.code} name={engineer.name} compact source="search" requestHref={engineer.plan === "free" ? `/booking/build/new?to=${engineer.code}` : null} />
    <CompareButton kind="engineer" item={{ code: engineer.code, name: engineer.name, photo: engineer.photo, groups: engineer.types.map(({ key }) => key) }} />
  </article>
);

export default EngineerCard;
