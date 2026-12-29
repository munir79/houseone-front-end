import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck, CalendarDays, Clock, Layers, Lightbulb, MapPin, Maximize, Mountain, Package, Star, Users, Wallet } from "lucide-react";
import ProjectCard from "@/components/engineer/ProjectCard";
import { MistriAvatar } from "@/components/mistri/MistriCard";
import ProviderContact from "@/components/provider/ProviderContact";
import ProjectViewTracker from "@/components/engineer/ProjectViewTracker";
import { costText, engineerPath, projectPath, typesText, videoEmbedUrl } from "@/lib/engineerOptions";
import { codeOfSlug } from "@/lib/mistriOptions";
import { fetchEngineerProject } from "@/lib/publicEngineer";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

const getProject = cache(async (slug, code) => fetchEngineerProject(codeOfSlug(slug), code).catch(() => null));

export async function generateMetadata({ params }) {
  const { slug, project: code } = await params;
  const data = await getProject(slug, code);
  if (!data) return { title: "প্রকল্প" };
  const { provider, project } = data;
  const title = `${project.title} — ${provider.name}`;
  const description = `${project.kindName} · ${project.areaName}, ${project.district} · ${project.year}. ${project.description}`.slice(0, 200);
  return { title, description, alternates: { canonical: projectPath(provider, project) }, openGraph: { title, description, type: "article", ...(project.photos[0] ? { images: [{ url: project.photos[0] }] } : {}) } };
}

const Fact = ({ icon: Icon, label, value }) =>
  value ? (
    <li className="flex items-start gap-2 rounded-xl bg-background p-3">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
      <span className="min-w-0">
        <span className="block text-xs text-muted">{label}</span>
        <span className="block text-sm font-semibold wrap-break-word">{value}</span>
      </span>
    </li>
  ) : null;

const Story = ({ icon: Icon, title, text, tone }) =>
  text ? (
    <section className={`flex flex-col gap-1.5 rounded-2xl border p-4 ${tone}`}>
      <h2 className="flex items-center gap-2 text-base font-bold">
        <Icon className="h-5 w-5" aria-hidden="true" />
        {title}
      </h2>
      <p className="text-sm whitespace-pre-wrap wrap-break-word">{text}</p>
    </section>
  ) : null;

// একটা প্রকল্পের পাতা — কাজের গল্প; share করা যায়, Google পড়তে পারে
export default async function EngineerProjectPage({ params }) {
  const { slug, project: code } = await params;
  const data = await getProject(slug, code);
  if (!data) notFound();
  const { provider, project, others } = data;
  const [cover, ...rest] = project.photos;

  return (
    <div data-project-page className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 pt-6 md:px-6">
      <Link href={engineerPath(provider)} className="flex w-fit items-center gap-1 text-sm font-semibold text-primary hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {provider.name}-এর সব প্রকল্প
      </Link>

      <header className="flex flex-col gap-1">
        <p className="text-sm font-semibold text-primary">
          {project.kindName}
          {project.status === "ongoing" ? " · কাজ চলছে" : ""}
        </p>
        <h1 className="text-2xl leading-tight font-bold wrap-break-word sm:text-3xl">{project.title}</h1>
        <p className="flex items-center gap-1 text-sm text-muted">
          <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
          {project.areaName}, {project.district} · {toBanglaNumber(project.year)}
        </p>
      </header>

      <section data-project-gallery className="grid gap-2 sm:grid-cols-[2fr_1fr]">
        <a href={cover} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-2xl bg-primary-soft sm:row-span-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cover.replace("/upload/", "/upload/c_fill,w_1200,h_800,g_auto,q_auto,f_auto/")} alt={project.title} className="aspect-3/2 h-full w-full object-cover" />
        </a>
        {rest.length > 0 && (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-2">
            {rest.map((url, index) => (
              <a key={url} href={url} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-xl bg-primary-soft">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url.replace("/upload/", "/upload/c_fill,w_480,h_360,g_auto,q_auto,f_auto/")} alt={`ছবি ${toBanglaNumber(index + 2)}`} loading="lazy" className="aspect-4/3 h-full w-full object-cover" />
              </a>
            ))}
          </div>
        )}
      </section>

      {project.video && (
        <section data-project-video className="overflow-hidden rounded-2xl bg-foreground">
          <iframe src={videoEmbedUrl(project.video)} title={`${project.title} — ভিডিও`} loading="lazy" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen className="aspect-video w-full" />
        </section>
      )}

      <ul data-project-facts className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Fact icon={Mountain} label="জমি" value={project.landKatha ? `${toBanglaNumber(project.landKatha)} কাঠা` : ""} />
        <Fact icon={Layers} label="তলা" value={project.floors ? `${toBanglaNumber(project.floors)} তলা` : ""} />
        <Fact icon={Maximize} label="মোট আয়তন" value={project.sqft ? `${toBanglaNumber(project.sqft.toLocaleString("en-IN"))} বর্গফুট` : ""} />
        <Fact icon={Clock} label="সময় লেগেছে" value={project.durationMonths ? `${toBanglaNumber(project.durationMonths)} মাস` : ""} />
        <Fact icon={Users} label="টিম" value={project.teamSize ? `${toBanglaNumber(project.teamSize)} জন` : ""} />
        <Fact icon={Wallet} label={project.cost?.per === "sqft" ? "খরচ" : "মোট খরচ"} value={project.cost ? costText(project.cost) : ""} />
        <Fact icon={CalendarDays} label="সাল" value={toBanglaNumber(project.year)} />
      </ul>

      <section className="flex flex-col gap-1.5">
        <h2 className="text-base font-bold">কী কাজ করা হয়েছে</h2>
        <p className="text-sm whitespace-pre-wrap wrap-break-word">{project.description}</p>
      </section>

      <div className="grid gap-3 md:grid-cols-2">
        <Story icon={Mountain} title="চ্যালেঞ্জ" text={project.challenge} tone="border-warning/40 bg-warning-soft/40" />
        <Story icon={Lightbulb} title="সমাধান" text={project.solution} tone="border-success/40 bg-success-soft/40" />
      </div>

      {project.materials.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <Package className="h-5 w-5 text-primary" aria-hidden="true" />
            বিশেষ মাল ও পদ্ধতি
          </h2>
          <div className="flex flex-wrap gap-2">
            {project.materials.map((item) => (
              <span key={item} className="rounded-full bg-primary-soft px-3 py-1 text-sm font-medium text-primary">
                {item}
              </span>
            ))}
          </div>
        </section>
      )}

      {project.feedback && (
        <section data-project-feedback className="flex flex-col gap-2 rounded-2xl border-2 border-success/40 bg-surface p-4">
          <p className="flex items-center gap-1.5 text-sm font-semibold text-success">
            <BadgeCheck className="h-4 w-4" aria-hidden="true" />
            যাচাই করা গ্রাহকের মতামত
          </p>
          <p className="flex gap-0.5" aria-label={`${toBanglaNumber(project.feedback.stars)} তারা`}>
            {[1, 2, 3, 4, 5].map((value) => (
              <Star key={value} className={value <= project.feedback.stars ? "h-5 w-5 fill-warning text-warning" : "h-5 w-5 text-border"} aria-hidden="true" />
            ))}
          </p>
          {project.feedback.comment && <p className="text-sm whitespace-pre-wrap wrap-break-word">&ldquo;{project.feedback.comment}&rdquo;</p>}
          <p className="text-xs text-muted">— {project.feedback.name}</p>
        </section>
      )}

      <section className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4">
        <Link href={engineerPath(provider)} className="flex items-center gap-3">
          <MistriAvatar photo={provider.photo} name={provider.name} size="h-12 w-12 text-base" />
          <span className="min-w-0">
            <span className="flex items-center gap-1.5 font-bold wrap-break-word">
              {provider.name}
              {provider.isVerified && <BadgeCheck className="h-4 w-4 shrink-0 text-success" aria-label="যাচাই করা" />}
            </span>
            <span className="block text-xs text-muted">{typesText(provider.types)}</span>
          </span>
        </Link>
        <ProjectViewTracker code={provider.code} project={project.code} />
        <ProviderContact kind="engineer" code={provider.code} name={provider.name} source="project" project={project.code} message={`আসসালামু আলাইকুম, Grihox এ আপনার "${project.title}" কাজটা দেখলাম।`} />
      </section>

      {others.length > 0 && (
        <section className="flex flex-col gap-3 pb-8">
          <h2 className="text-base font-bold">আরও প্রকল্প</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((other) => (
              <ProjectCard key={other.code} provider={provider} project={other} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
