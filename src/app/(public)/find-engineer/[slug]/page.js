import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck, Building2, FileCheck2, Globe, HardHat, MapPin, Star, Users } from "lucide-react";
import ProjectCard from "@/components/engineer/ProjectCard";
import { MistriAvatar } from "@/components/mistri/MistriCard";
import ProviderContact from "@/components/provider/ProviderContact";
import ProviderFeedback from "@/components/provider/ProviderFeedback";
import { areaText, engineerPath, typesText } from "@/lib/engineerOptions";
import { codeOfSlug } from "@/lib/mistriOptions";
import { engineerPublicApi } from "@/lib/publicEngineer";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

const getEngineer = cache(async (slug) => engineerPublicApi.fetchOne(codeOfSlug(slug)).catch(() => null));

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const engineer = await getEngineer(slug);
  if (!engineer) return { title: "ইঞ্জিনিয়ার ও নির্মাণ" };
  const title = `${engineer.name} — ${typesText(engineer.types)} · ${areaText(engineer)}`;
  const description = (engineer.about || `${toBanglaNumber(engineer.projectCount)}টা শেষ করা প্রকল্প — ছবি, খরচ আর গ্রাহকের মতামত দেখুন।`).slice(0, 200);
  const cover = engineer.projects[0]?.cover || engineer.photo;
  return { title, description, alternates: { canonical: engineerPath(engineer) }, openGraph: { title, description, type: "profile", ...(cover ? { images: [{ url: cover }] } : {}) } };
}

const Fact = ({ icon: Icon, children }) => (
  <li className="flex items-start gap-2 text-sm">
    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
    <span className="min-w-0 wrap-break-word">{children}</span>
  </li>
);

const CREDENTIAL_NAMES = { ieb: "IEB সদস্য", iab: "IAB সদস্য", rajuk: "RAJUK তালিকাভুক্ত", tradeLicense: "ট্রেড লাইসেন্স" };

// একজন ইঞ্জিনিয়ার বা প্রতিষ্ঠানের পাতা — প্রকল্পই আগে; নম্বর চাপলে দেখায়
export default async function EngineerPage({ params }) {
  const { slug } = await params;
  const engineer = await getEngineer(slug);
  if (!engineer) notFound();
  const credentials = Object.entries(engineer.hasCredentials ?? {}).filter(([, has]) => has).map(([key]) => CREDENTIAL_NAMES[key]);

  return (
    <div data-engineer-page className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 pt-6 md:px-6">
      <Link href="/find-engineer" className="flex w-fit items-center gap-1 text-sm font-semibold text-primary hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        ইঞ্জিনিয়ার ও নির্মাণ খুঁজুন
      </Link>

      <header className="flex items-start gap-4">
        <MistriAvatar photo={engineer.photo} name={engineer.name} size="h-20 w-20 text-2xl sm:h-24 sm:w-24" />
        <div className="min-w-0">
          <h1 className="flex flex-wrap items-center gap-2 text-2xl font-bold">
            <span className="wrap-break-word">{engineer.name}</span>
            {engineer.isVerified && <BadgeCheck className="h-5 w-5 text-success" aria-label="যাচাই করা" />}
          </h1>
          <p className="flex items-center gap-1 text-sm text-muted">
            {engineer.kind === "company" ? <Building2 className="h-4 w-4" aria-hidden="true" /> : <HardHat className="h-4 w-4" aria-hidden="true" />}
            {engineer.kind === "company" ? "প্রতিষ্ঠান" : "একক"} · {typesText(engineer.types)}
          </p>
          <p className="mt-1 flex items-center gap-1 text-sm">
            <Star className="h-4 w-4 text-warning" aria-hidden="true" />
            {engineer.ratingCount ? `${toBanglaNumber(engineer.ratingAvg.toFixed(1))} · ${toBanglaNumber(engineer.ratingCount)} জনের রেটিং` : "নতুন — এখনো রেটিং নেই"}
          </p>
          {engineer.isBusy && <p className="mt-2 inline-block rounded-full bg-warning-soft px-2.5 py-0.5 text-xs font-semibold text-warning-foreground">এখন ব্যস্ত — ফোন করে জেনে নিন</p>}
        </div>
      </header>

      <div className="hidden md:block md:max-w-md">
        <ProviderContact kind="engineer" code={engineer.code} name={engineer.name} />
      </div>

      <section data-engineer-projects className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">শেষ করা প্রকল্প ({toBanglaNumber(engineer.projectCount)})</h2>
        {engineer.projects.length === 0 ? (
          <p className="rounded-xl bg-background px-4 py-6 text-center text-sm text-muted">এখনো কোনো প্রকল্প যোগ করেননি।</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {engineer.projects.map((project, index) => (
              <ProjectCard key={project.code} provider={engineer} project={project} isFeatured={index < engineer.featuredCount} />
            ))}
          </div>
        )}
      </section>

      <ul className="flex flex-col gap-2.5 rounded-2xl border border-border bg-surface p-4">
        <Fact icon={MapPin}>কাজ করেন: {areaText(engineer)}</Fact>
        {engineer.officeAddress || engineer.officeDistrict ? <Fact icon={Building2}>অফিস: {[engineer.officeAddress, engineer.officeDistrict].filter(Boolean).join(", ")}</Fact> : null}
        {engineer.experienceYears ? <Fact icon={Star}>{toBanglaNumber(engineer.experienceYears)} বছরের অভিজ্ঞতা</Fact> : null}
        {engineer.teamSize ? <Fact icon={Users}>টিমে {toBanglaNumber(engineer.teamSize)} জন</Fact> : null}
        {credentials.length > 0 && <Fact icon={FileCheck2}>কাগজ দিয়েছেন: {credentials.join(" · ")}</Fact>}
        {(engineer.website || engineer.facebook) && (
          <Fact icon={Globe}>
            {[engineer.website && { href: engineer.website, label: "Website" }, engineer.facebook && { href: engineer.facebook, label: "Facebook" }].filter(Boolean).map(({ href, label }, index) => (
              <span key={href}>
                {index > 0 && " · "}
                <a href={href} target="_blank" rel="noreferrer nofollow" className="font-semibold text-primary hover:underline">
                  {label}
                </a>
              </span>
            ))}
          </Fact>
        )}
      </ul>

      {engineer.about && (
        <section className="flex flex-col gap-1.5">
          <h2 className="text-base font-bold">{engineer.kind === "company" ? "প্রতিষ্ঠান সম্পর্কে" : "নিজের সম্পর্কে"}</h2>
          <p className="text-sm whitespace-pre-wrap wrap-break-word">{engineer.about}</p>
        </section>
      )}

      <ProviderFeedback kind="engineer" who="এঁকে" code={engineer.code} name={engineer.name} ratingAvg={engineer.ratingAvg} ratingCount={engineer.ratingCount} />

      <p className="pb-2 text-xs text-muted md:pb-8">Grihox শুধু যোগাযোগ করিয়ে দেয়, কোনো কমিশন নেয় না। চুক্তি লিখিত করুন, টাকা দিলে রসিদ রাখুন।</p>

      <div className="sticky bottom-0 z-30 -mx-4 border-t border-border bg-surface px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden">
        <ProviderContact kind="engineer" code={engineer.code} name={engineer.name} />
      </div>
    </div>
  );
}
