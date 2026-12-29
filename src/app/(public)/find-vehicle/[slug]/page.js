import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck, Briefcase, Building2, Clock, MapPin, Navigation, Star, Truck, Wallet } from "lucide-react";
import { MistriAvatar } from "@/components/mistri/MistriCard";
import ProviderContact from "@/components/provider/ProviderContact";
import ProviderFeedback from "@/components/provider/ProviderFeedback";
import { formatMoney } from "@/lib/formatMoney";
import { codeOfSlug, hoursText } from "@/lib/mistriOptions";
import { vehiclePublicApi } from "@/lib/publicVehicle";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { reachText, vehiclePath, vehicleTypesText } from "@/lib/vehicleOptions";
import { VERIFY_DOCS } from "@/lib/verificationDocs";

const getOwner = cache(async (slug) => vehiclePublicApi.fetchOne(codeOfSlug(slug)).catch(() => null));

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const owner = await getOwner(slug);
  if (!owner) return { title: "গাড়িওয়ালা" };
  const places = owner.garages.map(({ areaName }) => areaName).join(", ");
  const title = `${owner.name} — ${vehicleTypesText(owner.vehicles)} · ${places}`;
  const description = (owner.about || `${places} থেকে বাসা বদল আর মালামাল আনা-নেওয়া। সরাসরি কল বা WhatsApp।`).slice(0, 200);
  return { title, description, alternates: { canonical: vehiclePath(owner) }, openGraph: { title, description, type: "profile", ...(owner.photo ? { images: [{ url: owner.photo }] } : {}) } };
}

const Fact = ({ icon: Icon, children }) => (
  <li className="flex items-start gap-2 text-sm">
    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
    <span className="min-w-0 wrap-break-word">{children}</span>
  </li>
);

const destinationText = ({ mode, districts }) => (mode === "all" ? "সারা দেশে মাল নিয়ে যান" : mode === "some" ? `এই জেলাগুলোতেও যান: ${districts.join(", ")}` : "শুধু নিজের জেলাগুলোর ভেতরে");

// একজন গাড়িওয়ালার পাতা — Google এ আসে, share করা যায়; নম্বর চাপলে দেখায়, গাড়ির নম্বর কখনো নয়
export default async function VehicleOwnerPage({ params }) {
  const { slug } = await params;
  const owner = await getOwner(slug);
  if (!owner) notFound();

  return (
    <div data-vehicle-page className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 pt-6 md:px-6">
      <Link href="/find-vehicle" className="flex w-fit items-center gap-1 text-sm font-semibold text-primary hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        পিকআপ ও ট্রাক খুঁজুন
      </Link>

      <header className="flex items-start gap-4">
        <MistriAvatar photo={owner.photo} name={owner.name} size="h-20 w-20 text-2xl sm:h-24 sm:w-24" />
        <div className="min-w-0">
          <h1 className="flex flex-wrap items-center gap-2 text-2xl font-bold">
            <span className="wrap-break-word">{owner.name}</span>
            {owner.isVerified && <BadgeCheck className="h-5 w-5 text-success" aria-label="যাচাই করা" />}
          </h1>
          <p className="flex items-center gap-1 text-sm text-muted">
            {owner.kind === "company" ? <Building2 className="h-4 w-4" aria-hidden="true" /> : <Truck className="h-4 w-4" aria-hidden="true" />}
            {owner.kind === "company" ? `কোম্পানি · ${toBanglaNumber(owner.vehicles.length)}টা গাড়ি` : "একক মালিক"}
          </p>
          <p className="mt-1 flex items-center gap-1 text-sm">
            <Star className="h-4 w-4 text-warning" aria-hidden="true" />
            {owner.ratingCount ? `${toBanglaNumber(owner.ratingAvg.toFixed(1))} · ${toBanglaNumber(owner.ratingCount)} জনের রেটিং` : "নতুন — এখনো রেটিং নেই"}
          </p>
          {owner.isVerified && owner.verifiedDocs?.length > 0 && (
            <p data-verified-docs className="mt-1 flex items-center gap-1 text-xs font-semibold text-success-foreground">
              <BadgeCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              যাচাই করা: {owner.verifiedDocs.map((key) => VERIFY_DOCS.vehicle[key]?.short ?? key).join(", ")}
            </p>
          )}
          {owner.isBusy && <p className="mt-2 inline-block rounded-full bg-warning-soft px-2.5 py-0.5 text-xs font-semibold text-warning-foreground">এখন ব্যস্ত — ফোন করে জেনে নিন</p>}
        </div>
      </header>

      <div className="hidden md:block">
        <ProviderContact kind="vehicle" code={owner.code} name={owner.name} requestHref={owner.isFree ? `/booking/new?to=${owner.code}` : null} />
      </div>

      <section data-vehicle-fleet className="flex flex-col gap-2">
        <h2 className="text-base font-bold">গাড়ি</h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {owner.vehicles.map((vehicle, index) => (
            <li key={`${vehicle.type}-${index}`} className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3">
              {vehicle.photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={vehicle.photo.replace("/upload/", "/upload/c_fill,w_160,h_160,q_auto,f_auto/")} alt={vehicle.typeName} loading="lazy" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
              ) : (
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                  <Truck className="h-5 w-5" aria-hidden="true" />
                </span>
              )}
              <span className="min-w-0 text-sm">
                <span className="block font-semibold">{vehicle.typeName}</span>
                <span className="block text-xs text-muted">{[vehicle.tons ? `${toBanglaNumber(vehicle.tons)} টন` : null, vehicle.covered ? "কাভার্ড" : "খোলা"].filter(Boolean).join(" · ")}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <ul className="flex flex-col gap-2.5 rounded-2xl border border-border bg-surface p-4">
        {owner.garages.map(({ district, areaName, reachKm }) => (
          <Fact key={`${district}-${areaName}`} icon={MapPin}>
            {areaName}, {district} · {reachText(reachKm)}
          </Fact>
        ))}
        <Fact icon={Navigation}>{destinationText(owner.destination)}</Fact>
        <Fact icon={Briefcase}>{owner.services.map(({ name }) => name).join(" · ")}</Fact>
        {hoursText(owner.hours) && <Fact icon={Clock}>{hoursText(owner.hours)}</Fact>}
        <Fact icon={Wallet}>{owner.startingPrice !== null ? `${formatMoney(owner.startingPrice)} থেকে` : "দাম মাল আর দূরত্ব দেখে ফোনে জানাবেন"}</Fact>
        {owner.experienceYears ? <Fact icon={Star}>{toBanglaNumber(owner.experienceYears)} বছরের অভিজ্ঞতা</Fact> : null}
      </ul>

      {owner.about && (
        <section className="flex flex-col gap-1.5">
          <h2 className="text-base font-bold">নিজের সম্পর্কে</h2>
          <p className="text-sm whitespace-pre-wrap wrap-break-word">{owner.about}</p>
        </section>
      )}

      {owner.photos.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-base font-bold">কাজের ছবি</h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {owner.photos.map((url, index) => {
              const caption = owner.photoCaptions?.[index] ?? "";
              return (
                <a key={url} href={url} target="_blank" rel="noreferrer" data-public-photo={index} className="relative block aspect-square overflow-hidden rounded-xl border border-border bg-primary-soft">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url.replace("/upload/", "/upload/c_fill,w_480,h_480,q_auto,f_auto/")} alt={caption || `কাজের ছবি ${toBanglaNumber(index + 1)}`} loading="lazy" className="h-full w-full object-cover" />
                  {caption && <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/75 to-transparent px-2 pt-6 pb-1.5 text-xs font-medium text-white">{caption}</span>}
                </a>
              );
            })}
          </div>
        </section>
      )}

      <ProviderFeedback kind="vehicle" who="এই গাড়িওয়ালাকে" code={owner.code} name={owner.name} ratingAvg={owner.ratingAvg} ratingCount={owner.ratingCount} />

      <p className="pb-2 text-xs text-muted md:pb-8">Grihox শুধু যোগাযোগ করিয়ে দেয়, কোনো কমিশন নেয় না — দাম আর সময় গাড়িওয়ালার সাথে সরাসরি ঠিক করুন। অগ্রিম দিলে রসিদ বা bKash-এর প্রমাণ রাখুন।</p>

      {/* ফোনে পাতার নিচে লেগে থাকে — footer এ পৌঁছালে সরে যায় */}
      <div className="sticky bottom-0 z-30 -mx-4 border-t border-border bg-surface px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden">
        <ProviderContact kind="vehicle" code={owner.code} name={owner.name} requestHref={owner.isFree ? `/booking/new?to=${owner.code}` : null} />
      </div>
    </div>
  );
}
