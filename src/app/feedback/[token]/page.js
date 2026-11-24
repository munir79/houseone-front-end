"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { CheckCircle2, Link2Off, Star } from "lucide-react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Logo from "@/components/ui/Logo";
import Skeleton from "@/components/ui/Skeleton";
import Textarea from "@/components/ui/Textarea";
import { cn } from "@/lib/cn";
import { fetchFeedbackRequest, sendFeedback } from "@/lib/publicEngineer";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

// গ্রাহকের মতামত — WhatsApp এর link থেকে; login ছাড়া, একবারই
const FeedbackPage = () => {
  const { token } = useParams();
  const [info, setInfo] = useState(null);
  const [isMissing, setIsMissing] = useState(false);
  const [stars, setStars] = useState(0);
  const [tags, setTags] = useState([]);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    fetchFeedbackRequest(token)
      .then(setInfo)
      .catch(() => setIsMissing(true));
  }, [token]);

  const toggle = (tag) => setTags((prev) => (prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]));

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!stars) return setError("কত তারা — বাছুন");
    setError("");
    setIsSending(true);
    try {
      await sendFeedback(token, { stars, tags, comment });
      setIsDone(true);
    } catch (err) {
      setError(err.message || "পাঠানো যায়নি। আবার চেষ্টা করুন।");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-lg flex-col gap-4 bg-background px-4 py-6">
      <div className="flex justify-center">
        <Logo />
      </div>

      {isMissing ? (
        <Card data-feedback-closed className="flex flex-col items-center gap-2 py-10 text-center">
          <Link2Off className="h-10 w-10 text-muted" strokeWidth={1.5} aria-hidden="true" />
          <h1 className="text-lg font-semibold">link টা আর চালু নেই</h1>
          <p className="text-sm text-muted">যিনি পাঠিয়েছেন তাঁর কাছে নতুন link চান।</p>
        </Card>
      ) : !info ? (
        <Skeleton className="h-96 w-full rounded-2xl" />
      ) : isDone || info.isDone ? (
        <Card data-feedback-done className="flex flex-col items-center gap-2 py-10 text-center">
          <CheckCircle2 className="h-12 w-12 text-success" aria-hidden="true" />
          <h1 className="text-lg font-bold">ধন্যবাদ, {info.clientName}!</h1>
          <p className="text-sm text-muted">আপনার মতামত &quot;যাচাই করা গ্রাহক&quot; হিসেবে প্রকল্পের পাতায় দেখাবে।</p>
        </Card>
      ) : (
        <Card className="flex flex-col gap-4">
          {info.projectCover && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={info.projectCover.replace("/upload/", "/upload/c_fill,w_800,h_450,g_auto,q_auto,f_auto/")} alt="" className="aspect-video w-full rounded-xl object-cover" />
          )}
          <div>
            <p className="text-sm text-muted">আসসালামু আলাইকুম {info.clientName},</p>
            <h1 className="mt-1 text-lg font-bold wrap-break-word">
              {info.providerName} আপনার &quot;{info.projectTitle}&quot; কাজটা কেমন করেছেন?
            </h1>
            <p className="text-xs text-muted">{info.projectPlace}</p>
          </div>
          <form data-feedback-submit onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <div className="flex gap-1" role="radiogroup" aria-label="কত তারা">
              {[1, 2, 3, 4, 5].map((value) => (
                <button key={value} type="button" role="radio" aria-checked={stars === value} aria-label={`${toBanglaNumber(value)} তারা`} data-feedback-star={value} onClick={() => setStars(value)} className="flex h-12 w-12 items-center justify-center rounded-xl hover:bg-background">
                  <Star className={cn("h-9 w-9", value <= stars ? "fill-warning text-warning" : "text-border")} aria-hidden="true" />
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {info.tags.map((tag) => (
                <button key={tag} type="button" aria-pressed={tags.includes(tag)} onClick={() => toggle(tag)} className={cn("min-h-10 rounded-full border px-3 text-sm font-medium", tags.includes(tag) ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface")}>
                  {tag}
                </button>
              ))}
            </div>
            <Textarea id="feedbackComment" label="কিছু বলতে চাইলে (ঐচ্ছিক)" rows={3} maxLength={500} placeholder="কাজের মান, সময়, ব্যবহার…" value={comment} onChange={(e) => setComment(e.target.value)} />
            {error && <p className="text-sm text-danger">{error}</p>}
            <Button type="submit" size="lg" isLoading={isSending}>
              মতামত পাঠান
            </Button>
            <p className="text-center text-xs text-muted">আপনার নম্বর কোথাও দেখানো হবে না।</p>
          </form>
        </Card>
      )}
    </main>
  );
};

export default FeedbackPage;
