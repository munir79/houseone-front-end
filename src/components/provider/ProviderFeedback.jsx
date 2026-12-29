"use client";

import { useEffect, useState } from "react";
import { Flag, Loader2, Star } from "lucide-react";
import { toast } from "sonner";
import { REVIEW_TAGS, ReviewItem, Stars } from "@/components/provider/ReviewParts";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import Textarea from "@/components/ui/Textarea";
import { cn } from "@/lib/cn";
import { PROVIDER_PUBLIC_APIS } from "@/lib/providerPublicApis";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

const REPORT_REASONS = {
  no_answer: "ফোন ধরেন না / ভুল নম্বর",
  bad_behavior: "খারাপ ব্যবহার",
  fraud: "টাকা নিয়ে কাজ করেননি / প্রতারণা",
  fake: "ভুয়া প্রোফাইল",
  other: "অন্য কারণ",
};

// রেটিং দেওয়ার ফর্ম — যিনি নম্বর দেখেছেন, কাজের পরে
const RateCard = ({ api, code, name, onDone }) => {
  const [stars, setStars] = useState(0);
  const [tags, setTags] = useState([]);
  const [comment, setComment] = useState("");
  const [reviewer, setReviewer] = useState("");
  const [isSending, setIsSending] = useState(false);

  const toggleTag = (tag) => setTags((prev) => (prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]));

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!stars) return toast.error("কত তারা — বাছুন");
    setIsSending(true);
    try {
      const result = await api.sendReview(code, { stars, tags, comment, name: reviewer });
      toast.success("ধন্যবাদ! আপনার রেটিং দেখা যাচ্ছে");
      onDone(result.review);
    } catch (err) {
      toast.error(err.message || "পাঠানো যায়নি। আবার চেষ্টা করুন।");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <form data-rate-card onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 rounded-2xl border-2 border-primary/30 bg-primary-soft/40 p-4">
      <div>
        <h2 className="text-base font-bold wrap-break-word">{name}-এর কাজ কেমন হয়েছে?</h2>
        <p className="text-sm text-muted">আপনার রেটিং অন্যদের ঠিক মিস্ত্রি বাছতে সাহায্য করবে।</p>
      </div>
      <div className="flex gap-1" role="radiogroup" aria-label="কত তারা">
        {[1, 2, 3, 4, 5].map((value) => (
          <button key={value} type="button" role="radio" aria-checked={stars === value} aria-label={`${toBanglaNumber(value)} তারা`} data-star={value} onClick={() => setStars(value)} className="flex h-11 w-11 items-center justify-center rounded-xl hover:bg-surface">
            <Star className={cn("h-8 w-8", value <= stars ? "fill-warning text-warning" : "text-border")} aria-hidden="true" />
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {REVIEW_TAGS.map((tag) => (
          <button key={tag} type="button" aria-pressed={tags.includes(tag)} onClick={() => toggleTag(tag)} className={cn("min-h-10 rounded-full border px-3 text-sm font-medium", tags.includes(tag) ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface")}>
            {tag}
          </button>
        ))}
      </div>
      <Textarea id="reviewComment" label="কিছু বলতে চাইলে (ঐচ্ছিক)" rows={2} maxLength={500} value={comment} onChange={(e) => setComment(e.target.value)} />
      <Input id="reviewName" label="আপনার নাম (ঐচ্ছিক)" maxLength={40} placeholder="না দিলে 'একজন গ্রাহক'" value={reviewer} onChange={(e) => setReviewer(e.target.value)} />
      <Button type="submit" isLoading={isSending} className="w-full sm:w-fit">
        রেটিং দিন
      </Button>
    </form>
  );
};

const ReportModal = ({ api, code, onClose }) => {
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!reason) return toast.error("কারণ বাছুন");
    if (reason === "other" && !note.trim()) return toast.error("কী হয়েছে লিখুন");
    setIsSending(true);
    try {
      await api.sendReport(code, { reason, note });
      toast.success("রিপোর্ট পেয়েছি — আমরা দেখব");
      onClose();
    } catch (err) {
      toast.error(err.message || "পাঠানো যায়নি।");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Modal title="রিপোর্ট করুন" onClose={onClose}>
      <form data-report-form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm text-muted">কী সমস্যা হয়েছে?</legend>
          {Object.entries(REPORT_REASONS).map(([key, label]) => (
            <label key={key} className={cn("flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-3 text-sm", reason === key ? "border-primary bg-primary-soft" : "border-border")}>
              <input type="radio" name="reportReason" value={key} checked={reason === key} onChange={() => setReason(key)} className="h-4 w-4 accent-primary" />
              {label}
            </label>
          ))}
        </fieldset>
        <Textarea id="reportNote" label={reason === "other" ? "কী হয়েছে" : "বিস্তারিত (ঐচ্ছিক)"} rows={3} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} />
        <Button type="submit" variant="danger" isLoading={isSending} className="w-full">
          রিপোর্ট পাঠান
        </Button>
      </form>
    </Modal>
  );
};

// সেবাদাতার public পাতার নিচে — দেখা গোনা, রেটিং চাওয়া, রিভিউ, রিপোর্ট
// রিভিউর নিচে কার জবাব
const REPLY_LABEL = { mistri: "মিস্ত্রির জবাব", vehicle: "গাড়িওয়ালার জবাব", engineer: "ইঞ্জিনিয়ারের জবাব" };

// kind — "mistri" বা "vehicle"; who — "এই মিস্ত্রিকে" / "এই গাড়িওয়ালাকে"
const ProviderFeedback = ({ kind = "mistri", code, name, ratingAvg, ratingCount, who = "এই মিস্ত্রিকে" }) => {
  const api = PROVIDER_PUBLIC_APIS[kind];
  const [status, setStatus] = useState(null);
  const [reviews, setReviews] = useState(null);
  const [cursor, setCursor] = useState(null);
  const [isMore, setIsMore] = useState(false);
  const [isReporting, setIsReporting] = useState(false);

  useEffect(() => {
    api.recordView(code).catch(() => null);
    api.fetchReviewStatus(code).then(setStatus).catch(() => null);
    api.fetchReviews(code)
      .then((page) => {
        setReviews(page.data);
        setCursor(page.nextCursor);
      })
      .catch(() => setReviews([]));
  }, [api, code]);

  const loadMore = async () => {
    setIsMore(true);
    try {
      const page = await api.fetchReviews(code, cursor);
      setReviews((prev) => [...prev, ...page.data]);
      setCursor(page.nextCursor);
    } catch {
      toast.error("আনা যায়নি");
    } finally {
      setIsMore(false);
    }
  };

  const handleRated = (review) => {
    setStatus({ canReview: false, reason: "done" });
    setReviews((prev) => [review, ...(prev ?? [])]);
  };

  return (
    <>
      {status?.canReview && <RateCard api={api} code={code} name={name} onDone={handleRated} />}

      <section data-mistri-reviews className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold">রেটিং ও রিভিউ</h2>
          {ratingCount > 0 && (
            <span className="flex items-center gap-2 text-sm">
              <Stars value={ratingAvg} />
              <span className="font-semibold">{toBanglaNumber(ratingAvg.toFixed(1))}</span>
              <span className="text-muted">· {toBanglaNumber(ratingCount)} জন</span>
            </span>
          )}
        </div>
        {reviews === null ? (
          <p className="flex items-center gap-2 text-sm text-muted">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            আনা হচ্ছে
          </p>
        ) : reviews.length === 0 ? (
          <p className="rounded-xl bg-background px-3 py-3 text-sm text-muted">এখনো রিভিউ নেই। যিনি যোগাযোগ করে কাজ করিয়েছেন, তিনি রেটিং দিতে পারবেন।</p>
        ) : (
          <div className="divide-y divide-border rounded-2xl border border-border bg-surface px-4 py-4">
            {reviews.map((review) => (
              <ReviewItem key={review._id} review={review} replyLabel={REPLY_LABEL[kind] ?? "সেবাদাতার জবাব"} />
            ))}
          </div>
        )}
        {cursor && (
          <Button variant="outline" onClick={loadMore} isLoading={isMore} className="w-full sm:w-fit">
            আরও রিভিউ
          </Button>
        )}
        {status?.reason === "too_soon" && <p className="text-xs text-muted">কাজ শেষে এই পাতায় ফিরে রেটিং দিতে পারবেন।</p>}
      </section>

      <button type="button" data-report-open onClick={() => setIsReporting(true)} className="flex w-fit items-center gap-1.5 text-xs font-medium text-muted hover:text-danger">
        <Flag className="h-3.5 w-3.5" aria-hidden="true" />
        {who} নিয়ে সমস্যা? রিপোর্ট করুন
      </button>
      {isReporting && <ReportModal api={api} code={code} onClose={() => setIsReporting(false)} />}
    </>
  );
};

export default ProviderFeedback;
