import { Star } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatTimeAgo } from "@/lib/formatTimeAgo";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

export const REVIEW_TAGS = ["সময়মতো এসেছেন", "ভালো কাজ", "দাম ঠিক", "ভদ্র ব্যবহার", "পরিষ্কার কাজ"];
// English portal এ একই ট্যাগ
const REVIEW_TAGS_EN = { "সময়মতো এসেছেন": "On time", "ভালো কাজ": "Good work", "দাম ঠিক": "Fair price", "ভদ্র ব্যবহার": "Polite", "পরিষ্কার কাজ": "Clean work" };

// তারা দেখানো — পড়ার জন্য লেখাও থাকে
export const Stars = ({ value, size = "h-4 w-4", lang }) => (
  <span className="inline-flex items-center gap-0.5" role="img" aria-label={lang === "en" ? `${value} stars` : `${toBanglaNumber(value)} তারা`}>
    {[1, 2, 3, 4, 5].map((star) => (
      <Star key={star} className={cn(size, star <= Math.round(value) ? "fill-warning text-warning" : "text-border")} aria-hidden="true" />
    ))}
  </span>
);

// একটা রিভিউ — তারা, ট্যাগ, মন্তব্য, সেবাদাতার জবাব; footer এ সেবাদাতার বোতাম
// replyLabel — "মিস্ত্রির জবাব", "গাড়িওয়ালার জবাব"…; lang "en" — ইঞ্জিনিয়ারের portal
export const ReviewItem = ({ review, footer, replyLabel = "সেবাদাতার জবাব", lang }) => (
  <article data-review className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="flex items-center gap-2">
        <Stars value={review.stars} lang={lang} />
        <span className="text-sm font-semibold">{review.name || (lang === "en" ? "A client" : "একজন গ্রাহক")}</span>
      </span>
      <span className="text-xs text-muted">{formatTimeAgo(review.createdAt)}</span>
    </div>
    {review.tags.length > 0 && (
      <div className="flex flex-wrap gap-1.5">
        {review.tags.map((tag) => (
          <span key={tag} className="rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-medium text-primary">
            {lang === "en" ? REVIEW_TAGS_EN[tag] ?? tag : tag}
          </span>
        ))}
      </div>
    )}
    {review.comment && <p className="text-sm whitespace-pre-wrap wrap-break-word">{review.comment}</p>}
    {review.reply && (
      <div className="rounded-xl bg-background px-3 py-2 text-sm">
        <p className="text-xs font-semibold text-muted">{replyLabel}</p>
        <p className="wrap-break-word whitespace-pre-wrap">{review.reply.text}</p>
      </div>
    )}
    {footer}
  </article>
);
