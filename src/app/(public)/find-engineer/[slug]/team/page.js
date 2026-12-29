import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck, Users } from "lucide-react";
import TeamMemberCard from "@/components/engineer/TeamMemberCard";
import ProviderContact from "@/components/provider/ProviderContact";
import { MistriAvatar } from "@/components/mistri/MistriCard";
import { engineerPath, typesText } from "@/lib/engineerOptions";
import { codeOfSlug } from "@/lib/mistriOptions";
import { fetchEngineerTeam } from "@/lib/publicEngineer";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

const getTeam = async (slug) => fetchEngineerTeam(codeOfSlug(slug)).catch(() => null);

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const team = await getTeam(slug);
  if (!team) return { title: "দল" };
  const title = `${team.provider.name} এর দল — ${toBanglaNumber(team.teamSize)} জন`;
  const description = team.members
    .slice(0, 4)
    .map(({ name, designation }) => `${name} (${designation})`)
    .join(", ");
  return { title, description, alternates: { canonical: `${engineerPath(team.provider)}/team` } };
}

// একটা প্রতিষ্ঠানের পুরো দল — ছবি, পদ, অভিজ্ঞতা, যোগ্যতা, দক্ষতা, পরিচয়
export default async function EngineerTeamPage({ params }) {
  const { slug } = await params;
  const team = await getTeam(slug);
  if (!team) notFound();
  const { provider, members } = team;

  return (
    <div data-public-team className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 py-6 md:px-6">
      <Link href={engineerPath(provider)} className="flex w-fit items-center gap-1 text-sm font-semibold text-primary hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {provider.name} এর পাতায় ফিরুন
      </Link>
      <header className="flex items-center gap-4 rounded-2xl bg-linear-to-br from-sidebar via-sidebar to-sidebar-end p-5 text-sidebar-foreground">
        <MistriAvatar photo={provider.photo} name={provider.name} size="h-16 w-16 text-xl" />
        <div className="min-w-0">
          <h1 className="flex items-center gap-1.5 text-xl font-bold wrap-break-word sm:text-2xl">
            {provider.name}
            {provider.isVerified && <BadgeCheck className="h-5 w-5 shrink-0 text-sidebar-accent" aria-label="যাচাই করা" />}
          </h1>
          <p className="text-sm text-sidebar-foreground/75">{typesText(provider.types)}</p>
          <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold">
            <Users className="h-4 w-4 text-sidebar-accent" aria-hidden="true" />
            আমাদের দল · {toBanglaNumber(team.teamSize)} জন
          </p>
        </div>
      </header>

      <ProviderContact kind="engineer" code={provider.code} name={provider.name} source="team" message={`আসসালামু আলাইকুম, Grihox এ ${provider.name} এর দল দেখে যোগাযোগ করছি।`} />

      {members.length === 0 ? (
        <p className="rounded-xl bg-background px-4 py-8 text-center text-sm text-muted">এখনো দলের কাউকে যোগ করা হয়নি।</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {members.map((member) => (
            <TeamMemberCard key={member._id} member={member} isFull />
          ))}
        </ul>
      )}
    </div>
  );
}
