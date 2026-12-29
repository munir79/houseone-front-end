import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck, Briefcase, Clock, MapPin, Star, Users, Wallet } from "lucide-react";
import { MistriAvatar } from "@/components/mistri/MistriCard";
import ProviderContact from "@/components/provider/ProviderContact";
import ProviderFeedback from "@/components/provider/ProviderFeedback";
import { formatMoney } from "@/lib/formatMoney";
import { codeOfSlug, hoursText, mistriPath, workNames } from "@/lib/mistriOptions";
import { fetchMistri } from "@/lib/publicMistri";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { VERIFY_DOCS } from "@/lib/verificationDocs";

const getMistri = cache(async (slug) => fetchMistri(codeOfSlug(slug)).catch(() => null));

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const mistri = await getMistri(slug);
  if (!mistri) return { title: "মিস্ত্রি" };
  const title = `${mistri.name} — ${workNames(mistri.workTypes)} · ${mistri.areaName}`;
  const description = (mistri.about || `${mistri.areaName} ও আশেপাশে ${toBanglaNumber(mistri.radiusKm)} কিমির মধ্যে কাজ করেন। সরাসরি কল বা WhatsApp।`).slice(0, 200);
  return { title, description, alternates: { canonical: mistriPath(mistri) }, openGraph: { title, description, type: "profile", ...(mistri.photo ? { images: [{ url: mistri.photo }] } : {}) } };
}

const Fact = ({ icon: Icon, children }) => (
  <li className="flex items-start gap-2 text-sm">
    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
    <span className="min-w-0 wrap-break-word">{children}</span>
  </li>
);

// একজন মিস্ত্রির পাতা — Google এ আসে, share করা যায়; নম্বর চাপলে দেখায়
export default async function MistriPage({ params }) {
  const { slug } = await params;
  const mistri = await getMistri(slug);
  if (!mistri) notFound();

  return (
    <div data-mistri-page className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 pt-6 md:px-6">
      <Link href="/find-mistri" className="flex w-fit items-center gap-1 text-sm font-semibold text-primary hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        মিস্ত্রি খুঁজুন
      </Link>

      <header className="flex items-start gap-4">
        <MistriAvatar photo={mistri.photo} name={mistri.name} size="h-20 w-20 text-2xl sm:h-24 sm:w-24" />
        <div className="min-w-0">
          <h1 className="flex flex-wrap items-center gap-2 text-2xl font-bold">
            <span className="wrap-break-word">{mistri.name}</span>
            {mistri.isVerified && <BadgeCheck className="h-5 w-5 text-success" aria-label="যাচাই করা" />}
          </h1>
          <p className="text-sm text-muted">{workNames(mistri.workTypes)}</p>
          <p className="mt-1 flex items-center gap-1 text-sm">
            <Star className="h-4 w-4 text-warning" aria-hidden="true" />
            {mistri.ratingCount ? `${toBanglaNumber(mistri.ratingAvg.toFixed(1))} · ${toBanglaNumber(mistri.ratingCount)} জনের রেটিং` : "নতুন — এখনো রেটিং নেই"}
          </p>
          {mistri.isVerified && mistri.verifiedDocs?.length > 0 && (
            <p data-verified-docs className="mt-1 flex items-center gap-1 text-xs font-semibold text-success-foreground">
              <BadgeCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              যাচাই করা: {mistri.verifiedDocs.map((key) => VERIFY_DOCS.mistri[key]?.short ?? key).join(", ")}
            </p>
          )}
          {mistri.isBusy && <p className="mt-2 inline-block rounded-full bg-warning-soft px-2.5 py-0.5 text-xs font-semibold text-warning-foreground">এখন ব্যস্ত — ফোন করে জেনে নিন</p>}
        </div>
      </header>

      <div className="hidden md:block">
        <ProviderContact code={mistri.code} name={mistri.name} requestHref={mistri.isFree ? `/booking/mistri/new?to=${mistri.code}` : null} />
      </div>

      <ul className="flex flex-col gap-2.5 rounded-2xl border border-border bg-surface p-4">
        <Fact icon={MapPin}>
          {mistri.areaName} ও আশেপাশে · {toBanglaNumber(mistri.radiusKm)} কিমির মধ্যে যান
        </Fact>
        {hoursText(mistri.hours) && <Fact icon={Clock}>{hoursText(mistri.hours)}</Fact>}
        <Fact icon={Wallet}>{mistri.visitCharge !== null ? `ভিজিট চার্জ ${formatMoney(mistri.visitCharge)} থেকে` : "দাম কাজ দেখে ফোনে জানাবেন"}</Fact>
        {mistri.experienceYears ? <Fact icon={Briefcase}>{toBanglaNumber(mistri.experienceYears)} বছরের অভিজ্ঞতা</Fact> : null}
        {mistri.teamSize ? <Fact icon={Users}>{toBanglaNumber(mistri.teamSize)} জনের দল</Fact> : null}
      </ul>

      {mistri.about && (
        <section className="flex flex-col gap-1.5">
          <h2 className="text-base font-bold">নিজের সম্পর্কে</h2>
          <p className="text-sm whitespace-pre-wrap wrap-break-word">{mistri.about}</p>
        </section>
      )}

      {mistri.photos.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-base font-bold">কাজের ছবি</h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {mistri.photos.map((url, index) => {
              const caption = mistri.photoCaptions?.[index] ?? "";
              const work = mistri.photoWorkTypes?.[index] ?? "";
              return (
                <a key={url} href={url} target="_blank" rel="noreferrer" data-public-photo={index} className="relative block aspect-square overflow-hidden rounded-xl border border-border bg-primary-soft">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url.replace("/upload/", "/upload/c_fill,w_480,h_480,q_auto,f_auto/")} alt={caption || `কাজের ছবি ${toBanglaNumber(index + 1)}`} loading="lazy" className="h-full w-full object-cover" />
                  {work && <span className="absolute top-1.5 left-1.5 rounded-md bg-surface/90 px-1.5 py-0.5 text-[11px] font-semibold text-primary shadow-card">{work}</span>}
                  {caption && <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/75 to-transparent px-2 pt-6 pb-1.5 text-xs font-medium text-white">{caption}</span>}
                </a>
              );
            })}
          </div>
        </section>
      )}

      <ProviderFeedback code={mistri.code} name={mistri.name} ratingAvg={mistri.ratingAvg} ratingCount={mistri.ratingCount} />

      <p className="pb-2 text-xs text-muted md:pb-8">Grihox শুধু যোগাযোগ করিয়ে দেয় — কাজ আর দাম মিস্ত্রির সাথে সরাসরি ঠিক করুন।</p>

      {/* ফোনে পাতার নিচে লেগে থাকে — footer এ পৌঁছালে সরে যায় */}
      <div className="sticky bottom-0 z-30 -mx-4 border-t border-border bg-surface px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden">
        <ProviderContact code={mistri.code} name={mistri.name} requestHref={mistri.isFree ? `/booking/mistri/new?to=${mistri.code}` : null} />
      </div>
    </div>
  );
}
