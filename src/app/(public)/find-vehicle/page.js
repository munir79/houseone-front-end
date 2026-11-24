import { Suspense } from "react";
import Link from "next/link";
import { Gavel, PackageCheck, Search, ShieldCheck, Tags, Truck } from "lucide-react";
import LastPlaceRedirect from "@/components/provider/LastPlaceRedirect";
import ProviderResults from "@/components/provider/ProviderResults";
import { HowItWorks, VehicleFaq } from "@/components/vehicle/VehicleGuide";
import VehicleSearch, { VEHICLE_PLACE_KEY } from "@/components/vehicle/VehicleSearch";
import LinkButton from "@/components/ui/LinkButton";
import { vehiclePublicApi } from "@/lib/publicVehicle";
import { VEHICLE_TYPES } from "@/lib/vehicleOptions";

const headingOf = (params) => {
  const type = VEHICLE_TYPES.find(({ key }) => key === params.type)?.name;
  const where = typeof params.place === "string" && params.place.trim() ? params.place.trim().slice(0, 60) : "";
  // GPS দিয়ে খুঁজলে জায়গার নাম "আমার লোকেশন" — তখন "আপনার কাছের"
  if (where === "আমার লোকেশন") return type ? `আপনার কাছের ${type}` : "আপনার কাছের পিকআপ ও ট্রাক";
  if (type && where) return `${where} থেকে ${type}`;
  if (type) return `${type} ভাড়া`;
  return where ? `${where} থেকে পিকআপ ও ট্রাক` : "পিকআপ ও ট্রাক ভাড়া";
};

export async function generateMetadata({ searchParams }) {
  const params = await searchParams;
  const title = `${headingOf(params)} · Grihox`;
  const description = "বাসা বদল, অফিস বদল আর মালামাল আনা-নেওয়ার জন্য কাছের ভ্যান, পিকআপ আর ট্রাক — সরাসরি কল বা WhatsApp, কোনো কমিশন নেই।";
  return { title, description, alternates: { canonical: "/find-vehicle" }, openGraph: { title, description, type: "website" } };
}

const TRUST = [
  { icon: ShieldCheck, title: "যাচাই করা গাড়িওয়ালা", text: "রেটিং, শেষ করা কাজ আর গ্রাহকের মতামত দেখে বাছুন" },
  { icon: Tags, title: "একাধিক দাম দেখুন", text: "একবার লিখুন, কয়েকজনের দাম পান — একে অপরের দাম কেউ দেখেন না" },
  { icon: PackageCheck, title: "প্যাকিং ও লোক", text: "মাল তোলা-নামানো আর প্যাকিংয়ের সেবাসহ" },
  { icon: Truck, title: "ভ্যান থেকে বড় ট্রাক", text: "ছোট মাল থেকে পুরো বাসা — সব মাপের গাড়ি" },
];

// পিকআপ ও ট্রাক ভাড়া — login ছাড়া, সবার জন্য; Server এ তৈরি, তাই দ্রুত খোলে ও Google পড়তে পারে
export default async function FindVehiclePage({ searchParams }) {
  const params = await searchParams;
  const query = vehiclePublicApi.queryOf(params);
  const hasPlace = Boolean(params.lat && params.lng);
  const isBlank = Object.keys(params).length === 0;
  const initial = await vehiclePublicApi.fetchList(query).catch(() => null);

  return (
    <>
      {isBlank && <LastPlaceRedirect storageKey={VEHICLE_PLACE_KEY} path="/find-vehicle" />}
      <section className="relative isolate overflow-hidden bg-sidebar">
        {/* ছবি না থাকা পর্যন্ত — সবুজ আভা আর বড় হালকা ট্রাক */}
        <div className="absolute inset-0 -z-10 bg-linear-to-br from-sidebar via-sidebar to-primary/60" />
        <Truck className="absolute -right-10 bottom-0 -z-10 h-72 w-72 text-sidebar-foreground/5 md:h-96 md:w-96" aria-hidden="true" />
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 md:px-6 md:py-16">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-sidebar-accent">পিকআপ ও ট্রাক ভাড়া · কোনো কমিশন নেই</p>
            <h1 className="mt-2 text-3xl leading-tight font-bold tracking-tight text-sidebar-foreground sm:text-4xl">{headingOf(params)}</h1>
            <p className="mt-2 text-sm text-sidebar-foreground/90 sm:text-base">বাসা বদল, অফিস বদল বা মালামাল — কাছের গাড়িওয়ালার সাথে সরাসরি কল বা WhatsApp।</p>
          </div>

          <div data-vehicle-paths className="grid gap-3 sm:grid-cols-2 lg:max-w-3xl">
            <Link href="/booking/new" data-bid-path className="flex items-start gap-3 rounded-2xl border border-sidebar-foreground/20 bg-sidebar-foreground/10 p-4 backdrop-blur-md hover:bg-sidebar-foreground/20">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sidebar-accent/20 text-sidebar-accent">
                <Gavel className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block font-semibold text-sidebar-foreground">দাম নিন (বিড) →</span>
                <span className="block text-sm text-sidebar-foreground/85">বাসা বা অফিস বদল — একবার লিখুন, কয়েকজনের দাম দেখে সেরাটা বাছুন।</span>
              </span>
            </Link>
            <a href="#search" className="flex items-start gap-3 rounded-2xl border border-sidebar-accent/50 bg-sidebar-accent/15 p-4 backdrop-blur-md hover:bg-sidebar-accent/25">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sidebar-accent text-sidebar">
                <Search className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block font-semibold text-sidebar-foreground">সরাসরি খুঁজুন</span>
                <span className="block text-sm text-sidebar-foreground/85">এখনই গাড়ি লাগবে — কাছের গাড়িওয়ালাকে সরাসরি ফোন করুন।</span>
              </span>
            </a>
          </div>

          <div id="search" className="scroll-mt-20">
            <Suspense>
              <VehicleSearch key={query} />
            </Suspense>
          </div>
        </div>
      </section>

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 md:px-6 md:py-8">
        <ul data-vehicle-trust className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {TRUST.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex flex-col gap-2 rounded-2xl border border-border bg-surface p-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <Icon className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <span className="text-sm font-semibold">{title}</span>
              <span className="text-xs text-muted">{text}</span>
            </li>
          ))}
        </ul>

        <HowItWorks />

        <div id="results" className="scroll-mt-20">
          {initial ? (
            <ProviderResults key={query} kind="vehicle" initial={initial} query={query} isNearby={hasPlace} />
          ) : (
            <div className="rounded-2xl border border-border bg-surface px-4 py-10 text-center">
              <p className="font-semibold">খোঁজা যায়নি</p>
              <p className="mt-1 text-sm text-muted">একটু পরে আবার চেষ্টা করুন।</p>
            </div>
          )}
        </div>

        <VehicleFaq />

        <div className="flex flex-col items-center gap-2 rounded-2xl border border-border bg-surface px-4 py-6 text-center">
          <p className="font-semibold">আপনার কি ভ্যান, পিকআপ বা ট্রাক আছে?</p>
          <p className="text-sm text-muted">একক মালিক বা কোম্পানি — বিনামূল্যে প্রোফাইল খুলুন, কাছের গ্রাহক সরাসরি ফোন করবেন। কোনো কমিশন নেই।</p>
          <LinkButton href="/vehicle/join" variant="outline" size="sm" className="mt-1">
            <Truck className="h-4 w-4" aria-hidden="true" />
            গাড়িওয়ালা হিসেবে যোগ দিন
          </LinkButton>
        </div>
      </div>
    </>
  );
}
