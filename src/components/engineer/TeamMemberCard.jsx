import { Award, BriefcaseBusiness, GraduationCap } from "lucide-react";
import { cn } from "@/lib/cn";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

// নামের প্রথম দুই অক্ষর — "Engr. Karim Uddin" → "KU" (পদবি বাদ)
const initialsOf = (name) =>
  name
    .replace(/^(engr|ar|dr|mr|mrs|ms)\.?\s+/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

// দলের একজন — public পাতা; উপরে ছবি (নিচে গাঢ় আভায় নাম আর পদ), নিচে অভিজ্ঞতা, যোগ্যতা, দক্ষতা
// isFull — দলের পাতায় পরিচয় আর সব দক্ষতা; profile এ ছোট
const TeamMemberCard = ({ member, isFull = false }) => (
  <li data-team-member={member.name} className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-card transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-lg">
    <div className="relative aspect-4/5 overflow-hidden">
      {member.photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={member.photo.replace("/upload/", "/upload/c_fill,w_480,h_600,g_face,q_auto,f_auto/")} alt={member.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
      ) : (
        <span className="flex h-full w-full items-center justify-center bg-linear-to-br from-sidebar via-sidebar-end to-primary">
          <span className="flex h-20 w-20 items-center justify-center rounded-full border border-sidebar-accent/40 bg-sidebar-accent/10 text-2xl font-bold tracking-wide text-sidebar-accent">{initialsOf(member.name) || "?"}</span>
        </span>
      )}
      {/* নিচে গাঢ় আভা — ছবির উপর নাম পড়া যায় */}
      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-0.5 bg-linear-to-t from-black/85 via-black/45 to-transparent px-3 pt-10 pb-3">
        <p className="text-base leading-tight font-bold text-white wrap-break-word">{member.name}</p>
        <p className="flex items-center gap-1 text-xs font-semibold text-sidebar-accent">
          <BriefcaseBusiness className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="min-w-0 wrap-break-word">{member.designation}</span>
        </p>
      </div>
      {member.experienceYears ? (
        <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-bold text-sidebar shadow-card">
          <Award className="h-3 w-3 text-primary" aria-hidden="true" />
          {toBanglaNumber(member.experienceYears)} বছর
        </span>
      ) : null}
    </div>
    {(member.qualification || member.skills?.length > 0 || (isFull && member.bio)) && (
      <div className="flex flex-1 flex-col gap-2 p-3">
        {member.qualification && (
          <p className="flex items-start gap-1.5 text-xs text-muted">
            <GraduationCap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
            <span className="min-w-0 wrap-break-word">{member.qualification}</span>
          </p>
        )}
        {member.skills?.length > 0 && (
          <p className="flex flex-wrap gap-1">
            {(isFull ? member.skills : member.skills.slice(0, 3)).map((skill) => (
              <span key={skill} className="rounded-full border border-primary/15 bg-primary-soft/60 px-2 py-0.5 text-[11px] font-medium text-primary">
                {skill}
              </span>
            ))}
          </p>
        )}
        {isFull && member.bio && <p className={cn("text-sm text-muted wrap-break-word", "border-t border-border pt-2")}>{member.bio}</p>}
      </div>
    )}
  </li>
);

export default TeamMemberCard;
