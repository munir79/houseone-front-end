import Link from "next/link";
import { BadgeCheck, Building2, MapPin, Star, Truck, Users } from "lucide-react";
import { MistriAvatar } from "@/components/mistri/MistriCard";
import ProviderContact from "@/components/provider/ProviderContact";
import { formatMoney } from "@/lib/formatMoney";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { VEHICLE_TYPES, vehiclePath } from "@/lib/vehicleOptions";

const shortName = (key) => VEHICLE_TYPES.find((type) => type.key === key)?.short ?? key;

// খোঁজার কার্ড — নাম, কোন গাড়ি, কত দূরে, রেটিং, শুরুর দাম; Call ও WhatsApp
const VehicleCard = ({ owner }) => (
  <article data-vehicle-card={owner.name} className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card">
    <Link href={vehiclePath(owner)} className="flex items-start gap-3">
      <MistriAvatar photo={owner.photo} name={owner.name} />
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-1.5">
          <span className="text-base font-bold wrap-break-word">{owner.name}</span>
          {owner.isVerified && <BadgeCheck className="h-4 w-4 shrink-0 text-success" aria-label="যাচাই করা" />}
        </span>
        <span className="flex items-center gap-1 text-xs text-muted">
          {owner.kind === "company" ? <Building2 className="h-3.5 w-3.5" aria-hidden="true" /> : <Truck className="h-3.5 w-3.5" aria-hidden="true" />}
          {owner.kind === "company" ? `কোম্পানি · ${toBanglaNumber(owner.vehicleCount)}টা গাড়ি` : "একক মালিক"}
        </span>
        <span className="mt-1.5 flex flex-wrap gap-1">
          {owner.vehicleTypes.map(({ key }) => (
            <span key={key} className="rounded-md bg-primary-soft px-2 py-0.5 text-xs font-medium text-primary">
              {shortName(key)}
            </span>
          ))}
        </span>
        <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
          <span className="flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {owner.distanceKm !== null && owner.distanceKm !== undefined ? `${toBanglaNumber(owner.distanceKm)} কিমি · ${owner.areaName}` : `${owner.areaName}, ${owner.district}`}
          </span>
          <span className="flex items-center gap-1">
            <Star className="h-3.5 w-3.5 shrink-0 text-warning" aria-hidden="true" />
            {owner.ratingCount ? `${toBanglaNumber(owner.ratingAvg.toFixed(1))} (${toBanglaNumber(owner.ratingCount)})` : "নতুন"}
          </span>
          {owner.labour && (
            <span className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              লোক আছে
            </span>
          )}
          {owner.covered && <span>কাভার্ড আছে</span>}
        </span>
      </span>
    </Link>
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
      <span>{owner.startingPrice !== null && owner.startingPrice !== undefined ? `${formatMoney(owner.startingPrice)} থেকে` : "দাম ফোনে জানাবেন"}</span>
      {owner.isBusy && <span className="rounded-full bg-warning-soft px-2.5 py-0.5 text-xs font-semibold text-warning-foreground">এখন ব্যস্ত</span>}
    </div>
    <ProviderContact kind="vehicle" code={owner.code} name={owner.name} compact requestHref={owner.plan === "free" ? `/booking/new?to=${owner.code}` : null} />
  </article>
);

export default VehicleCard;
