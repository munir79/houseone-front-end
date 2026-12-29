import { Images, MapPin, UsersRound } from "lucide-react";
import { cn } from "@/lib/cn";
import { MAX_RESPONSES, RESPONSE_STATUS, kmText, whenText } from "@/lib/jobOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

// মিস্ত্রির চোখে একটা কাজ — কী কাজ, কোথায়, কবে, কত দূরে, কতজন সাড়া দিয়েছেন
const JobSummary = ({ job, isShort = false }) => {
  const status = job.myResponse ? RESPONSE_STATUS[job.myResponse.status ?? job.myResponse] : null;
  return (
    <div className="flex flex-col gap-1.5 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex flex-wrap items-center gap-2 font-bold wrap-break-word">
          {job.workTypeName}
          {job.isNew && <span data-new-label className="rounded-full bg-danger px-2 py-0.5 text-xs font-bold text-white">নতুন</span>}
        </p>
        {status && <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", status.tone)}>{status.label}</span>}
      </div>
      <p className="flex items-start gap-1.5 text-muted">
        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <span className="wrap-break-word">
          {job.areaName} · {whenText(job)}
          {job.distance !== null && job.distance !== undefined ? ` · ${kmText(job.distance)}` : ""}
        </span>
      </p>
      <p className={cn("wrap-break-word whitespace-pre-wrap", isShort && "line-clamp-2")}>{job.description}</p>
      <p className="flex flex-wrap items-center gap-3 text-xs text-muted">
        <span className="flex items-center gap-1">
          <UsersRound className="h-3.5 w-3.5" aria-hidden="true" />
          {toBanglaNumber(job.responseCount)}/{toBanglaNumber(MAX_RESPONSES)} জন সাড়া দিয়েছেন
        </span>
        {(job.photoCount ?? job.photos?.length ?? 0) > 0 && (
          <span className="flex items-center gap-1">
            <Images className="h-3.5 w-3.5" aria-hidden="true" />
            {toBanglaNumber(job.photoCount ?? job.photos.length)}টা ছবি
          </span>
        )}
      </p>
    </div>
  );
};

export default JobSummary;
