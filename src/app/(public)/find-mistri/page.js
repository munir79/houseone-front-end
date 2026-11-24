import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { Hand, Search, Wrench } from "lucide-react";
import LastPlaceRedirect from "@/components/provider/LastPlaceRedirect";
import ProviderResults from "@/components/provider/ProviderResults";
import MistriSearch from "@/components/mistri/MistriSearch";
import LinkButton from "@/components/ui/LinkButton";
import { MISTRI_HERO_IMAGE } from "@/lib/mistriOptions";
import { fetchMistris, fetchWorkTypes, mistriQuery } from "@/lib/publicMistri";

const headingOf = (params, workTypes) => {
  const work = workTypes.find(({ _id }) => _id === params.work)?.name;
  const where = typeof params.place === "string" && params.place.trim() ? params.place.trim().slice(0, 60) : "";
  // GPS দিয়ে খুঁজলে জায়গার নাম "আমার লোকেশন" — তখন "আপনার কাছের"
  if (where === "আমার লোকেশন") return work ? `আপনার কাছের ${work}` : "আপনার কাছের মিস্ত্রি";
  if (work && where) return `${where}-এ ${work}`;
  if (work) return `${work} খুঁজুন`;
  return where ? `${where}-এ মিস্ত্রি` : "কাছের মিস্ত্রি খুঁজুন";
};

export async function generateMetadata({ searchParams }) {
  const params = await searchParams;
  const workTypes = await fetchWorkTypes().catch(() => []);
  const title = `${headingOf(params, workTypes)} · Grihox`;
  const description = "ইলেকট্রিশিয়ান, প্লাম্বার, গ্যাস, AC, রং মিস্ত্রিসহ কাছের মিস্ত্রির সাথে সরাসরি কল বা WhatsApp — বিনামূল্যে।";
  return { title, description, alternates: { canonical: "/find-mistri" }, openGraph: { title, description, type: "website" } };
}

// মিস্ত্রি খুঁজুন — login ছাড়া, সবার জন্য; Server এ তৈরি, তাই দ্রুত খোলে ও Google পড়তে পারে
export default async function FindMistriPage({ searchParams }) {
  const params = await searchParams;
  const query = mistriQuery(params);
  const workTypes = await fetchWorkTypes().catch(() => []);
  const hasPlace = Boolean(params.lat && params.lng);
  // কিছুই বাছা নেই — শেষবারের এলাকা থাকলে সেখানে; না থাকলে সারা দেশ
  const isBlank = Object.keys(params).length === 0;
  const initial = await fetchMistris(query).catch(() => null);

  return (
    <>
      {isBlank && <LastPlaceRedirect storageKey="houseone_mistri_place" path="/find-mistri" />}
      {/* ছবি আলাদা ঘরে কাটা — এলাকার তালিকা hero র নিচে বেরোতে পারে */}
      <section className="relative isolate bg-sidebar">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <Image src={MISTRI_HERO_IMAGE} alt="" fill priority sizes="100vw" className="object-cover object-[78%_center]" />
          <div className="absolute inset-0 bg-linear-to-r from-sidebar/95 via-sidebar/75 to-sidebar/20" />
        </div>
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-10 md:px-6 md:py-16">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-sidebar-accent">মিস্ত্রি খুঁজুন · বিনামূল্যে</p>
            <h1 className="mt-2 text-3xl leading-tight font-bold tracking-tight text-sidebar-foreground sm:text-4xl">{headingOf(params, workTypes)}</h1>
            <p className="mt-2 text-sm text-sidebar-foreground/90 sm:text-base">কাছের মিস্ত্রির সাথে সরাসরি কল বা WhatsApp — মাঝখানে কোনো টাকা নেই।</p>
          </div>
          {/* দুই পথ — কাজ লিখে সাড়া নেওয়া, বা এখনই নিজে খুঁজে ফোন */}
          <div data-mistri-paths className="grid gap-3 sm:grid-cols-2 lg:max-w-3xl">
            <Link href="/booking/mistri/new" data-job-path className="flex items-start gap-3 rounded-2xl border border-sidebar-foreground/20 bg-sidebar-foreground/10 p-4 backdrop-blur-md hover:bg-sidebar-foreground/20">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sidebar-accent/20 text-sidebar-accent">
                <Hand className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block font-semibold text-sidebar-foreground">মিস্ত্রি ডাকুন →</span>
                <span className="block text-sm text-sidebar-foreground/85">কাজটা লিখুন — কাছের মিস্ত্রিরা সাড়া দেবেন, পছন্দের জনকে ফোন করুন।</span>
              </span>
            </Link>
            <a href="#search" className="flex items-start gap-3 rounded-2xl border border-sidebar-accent/50 bg-sidebar-accent/15 p-4 backdrop-blur-md hover:bg-sidebar-accent/25">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sidebar-accent text-sidebar">
                <Search className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block font-semibold text-sidebar-foreground">সরাসরি খুঁজুন</span>
                <span className="block text-sm text-sidebar-foreground/85">নিজে দেখে বেছে এখনই ফোন করুন।</span>
              </span>
            </a>
          </div>
          <div id="search" className="scroll-mt-20">
            <Suspense>
              <MistriSearch key={query} workTypes={workTypes} />
            </Suspense>
          </div>
        </div>
      </section>

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 md:px-6 md:py-8">
        {initial ? (
          <ProviderResults key={query} initial={initial} query={query} isNearby={hasPlace} />
        ) : (
          <div className="rounded-2xl border border-border bg-surface px-4 py-10 text-center">
            <p className="font-semibold">খোঁজা যায়নি</p>
            <p className="mt-1 text-sm text-muted">একটু পরে আবার চেষ্টা করুন।</p>
          </div>
        )}

        <div className="flex flex-col items-center gap-2 rounded-2xl border border-border bg-surface px-4 py-6 text-center">
          <p className="font-semibold">আপনি কি মিস্ত্রি?</p>
          <p className="text-sm text-muted">বিনামূল্যে প্রোফাইল খুলুন — কাছের বাড়িওয়ালা আর ভাড়াটিয়া আপনাকে সরাসরি ফোন করবেন।</p>
          <LinkButton href="/mistri/join" variant="outline" size="sm" className="mt-1">
            <Wrench className="h-4 w-4" aria-hidden="true" />
            মিস্ত্রি হিসেবে যোগ দিন
          </LinkButton>
        </div>
      </div>
    </>
  );
}
