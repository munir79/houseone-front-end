import Link from "next/link";
import { Images, PlayCircle, Star } from "lucide-react";
import { projectPath } from "@/lib/engineerOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

// একটা প্রকল্পের কার্ড — cover ছবি, নাম, কোথায়, কবে; ভিডিও আর গ্রাহকের তারা থাকলে চিহ্ন
const ProjectCard = ({ provider, project, isFeatured = false }) => (
  <Link href={projectPath(provider, project)} data-project-card={project.title} className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-card hover:border-primary">
    <span className="relative block aspect-4/3 bg-primary-soft">
      {project.cover && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={project.cover} alt={project.title} loading="lazy" className="h-full w-full object-cover transition-transform group-hover:scale-[1.02]" />
      )}
      {isFeatured && <span className="absolute top-2 left-2 rounded-full bg-warning px-2.5 py-0.5 text-xs font-bold text-warning-foreground">সেরা কাজ</span>}
      <span className="absolute right-2 bottom-2 flex gap-1">
        {project.hasVideo && (
          <span className="flex items-center gap-1 rounded-full bg-foreground/75 px-2 py-0.5 text-xs text-background">
            <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
            ভিডিও
          </span>
        )}
        <span className="flex items-center gap-1 rounded-full bg-foreground/75 px-2 py-0.5 text-xs text-background">
          <Images className="h-3.5 w-3.5" aria-hidden="true" />
          {toBanglaNumber(project.photoCount)}
        </span>
      </span>
    </span>
    <span className="flex flex-col gap-0.5 p-3">
      <span className="text-sm font-bold wrap-break-word">{project.title}</span>
      <span className="text-xs text-muted">
        {project.kindName} · {project.areaName}, {project.district} · {toBanglaNumber(project.year)}
        {project.status === "ongoing" ? " · চলছে" : ""}
      </span>
      {project.feedbackStars && (
        <span className="flex items-center gap-1 text-xs font-semibold text-success">
          <Star className="h-3.5 w-3.5 fill-warning text-warning" aria-hidden="true" />
          {toBanglaNumber(project.feedbackStars)} · যাচাই করা গ্রাহক
        </span>
      )}
    </span>
  </Link>
);

export default ProjectCard;
