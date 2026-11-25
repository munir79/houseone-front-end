import { Images, MapPin, UsersRound } from "lucide-react";
import { BUDGETS, MAX_RESPONSES, START_WHEN, labelOf } from "@/lib/buildOptions";
import { cn } from "@/lib/cn";
import { RESPONSE_STATUS } from "@/lib/jobOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

// ইঞ্জিনিয়ারের চোখে একটা প্রকল্প পোস্ট — কী চান, কোথায়, মাপ, কবে, বাজেট, কতজন সাড়া দিয়েছেন
const BuildSummary = ({ post, isShort = false }) => {
  const status = post.myResponse ? RESPONSE_STATUS[post.myResponse.status ?? post.myResponse] : null;
  return (
    <div className="flex flex-col gap-1.5 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-bold wrap-break-word">{post.needName}</p>
        {status && <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", status.tone)}>{status.label}</span>}
      </div>
      <p className="flex items-start gap-1.5 text-muted">
        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <span className="wrap-break-word">
          {post.areaName}, {post.district}
          {post.landKatha ? ` · ${toBanglaNumber(post.landKatha)} কাঠা` : ""}
          {post.floors ? ` · ${toBanglaNumber(post.floors)} তলা` : ""}
        </span>
      </p>
      <p className="text-xs text-muted">
        শুরু: {labelOf(START_WHEN, post.startWhen)}
        {post.budget ? ` · বাজেট: ${labelOf(BUDGETS, post.budget)}` : ""}
      </p>
      <p className={cn("wrap-break-word whitespace-pre-wrap", isShort && "line-clamp-2")}>{post.description}</p>
      <p className="flex flex-wrap items-center gap-3 text-xs text-muted">
        <span className="flex items-center gap-1">
          <UsersRound className="h-3.5 w-3.5" aria-hidden="true" />
          {toBanglaNumber(post.responseCount)}/{toBanglaNumber(MAX_RESPONSES)} জন আগ্রহী
        </span>
        {(post.photoCount ?? post.photos?.length ?? 0) > 0 && (
          <span className="flex items-center gap-1">
            <Images className="h-3.5 w-3.5" aria-hidden="true" />
            {toBanglaNumber(post.photoCount ?? post.photos.length)}টা ছবি
          </span>
        )}
      </p>
    </div>
  );
};

export default BuildSummary;
