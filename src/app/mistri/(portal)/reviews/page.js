"use client";

import { useEffect, useState } from "react";
import { Flag, MessageSquareReply, Star } from "lucide-react";
import { toast } from "sonner";
import { ReviewItem, Stars } from "@/components/mistri/MistriReviewParts";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import Textarea from "@/components/ui/Textarea";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useFlagMistriReviewMutation, useGetMyMistriProfileQuery, useLazyGetMyMistriReviewsQuery, useReplyMistriReviewMutation } from "@/redux/features/mistri/mistriApi";

// মিস্ত্রির বোতাম — একবার জবাব, ভুয়া মনে হলে জানানো
const ReviewActions = ({ review, onChange }) => {
  const [mode, setMode] = useState(null);
  const [text, setText] = useState("");
  const [reply, { isLoading: isReplying }] = useReplyMistriReviewMutation();
  const [flag, { isLoading: isFlagging }] = useFlagMistriReviewMutation();

  const handleSend = async () => {
    try {
      if (mode === "reply") {
        const { data } = await reply({ id: review._id, text }).unwrap();
        onChange({ ...review, reply: data.reply });
        toast.success("জবাব দেওয়া হয়েছে");
      } else {
        await flag({ id: review._id, note: text }).unwrap();
        onChange({ ...review, isFlagged: true });
        toast.success("জানানো হয়েছে — HouseOne দেখবে");
      }
      setMode(null);
      setText("");
    } catch (err) {
      toast.error(getErrorMessage(err, "হয়নি। আবার চেষ্টা করুন।"));
    }
  };

  if (mode) {
    return (
      <div className="flex flex-col gap-2">
        <Textarea
          id={`reviewAction-${review._id}`}
          label={mode === "reply" ? "আপনার জবাব (একবারই দেওয়া যায়, সবাই দেখবেন)" : "কেন ভুয়া মনে হচ্ছে?"}
          rows={2}
          maxLength={300}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="flex gap-2">
          <Button size="sm" onClick={handleSend} isLoading={isReplying || isFlagging} disabled={mode === "reply" && !text.trim()}>
            পাঠান
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setMode(null)}>
            বাতিল
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {!review.reply && (
        <Button size="sm" variant="outline" data-reply-open onClick={() => setMode("reply")}>
          <MessageSquareReply className="h-4 w-4" aria-hidden="true" />
          জবাব দিন
        </Button>
      )}
      {review.isFlagged ? (
        <span className="inline-flex items-center gap-1 text-xs text-muted">
          <Flag className="h-3.5 w-3.5" aria-hidden="true" />
          HouseOne-কে জানানো হয়েছে
        </span>
      ) : (
        <Button size="sm" variant="ghost" onClick={() => setMode("flag")}>
          <Flag className="h-4 w-4" aria-hidden="true" />
          ভুয়া মনে হচ্ছে?
        </Button>
      )}
    </div>
  );
};

// গ্রাহকের রেটিং — নতুন আগে, ১০টা করে
const MistriReviewsPage = () => {
  const { data: mine } = useGetMyMistriProfileQuery();
  const profile = mine?.data;
  const [load, { isFetching }] = useLazyGetMyMistriReviewsQuery();
  const [reviews, setReviews] = useState(null);
  const [cursor, setCursor] = useState(null);

  useEffect(() => {
    load(undefined)
      .unwrap()
      .then(({ data }) => {
        setReviews(data.data);
        setCursor(data.nextCursor);
      })
      .catch(() => setReviews([]));
  }, [load]);

  const loadMore = async () => {
    const { data } = await load(cursor).unwrap();
    setReviews((prev) => [...prev, ...data.data]);
    setCursor(data.nextCursor);
  };

  const replace = (next) => setReviews((prev) => prev.map((review) => (review._id === next._id ? next : review)));

  return (
    <>
      <PageHeader title="রেটিং ও রিভিউ" description="যাঁরা আপনার নম্বর দেখে কাজ করিয়েছেন, শুধু তাঁরাই রেটিং দিতে পারেন।" />

      {profile && (
        <Card className="flex flex-wrap items-center gap-4">
          <span className="text-4xl font-bold">{profile.ratingCount ? toBanglaNumber(profile.ratingAvg.toFixed(1)) : "—"}</span>
          <span className="flex flex-col gap-1">
            <Stars value={profile.ratingAvg} size="h-5 w-5" />
            <span className="text-sm text-muted">{profile.ratingCount ? `${toBanglaNumber(profile.ratingCount)} জন রেটিং দিয়েছেন` : "এখনো রেটিং নেই"}</span>
          </span>
        </Card>
      )}

      {reviews === null ? (
        <Skeleton className="h-40 w-full" />
      ) : reviews.length === 0 ? (
        <EmptyState icon={Star} title="এখনো রিভিউ নেই" description="কাজ শেষে গ্রাহককে বলুন আপনার পাতায় গিয়ে রেটিং দিতে। ভালো রেটিং থাকলে খোঁজায় বেশি বিশ্বাস পাবেন।" />
      ) : (
        <Card data-my-reviews className="divide-y divide-border">
          {reviews.map((review) => (
            <ReviewItem key={review._id} review={review} footer={<ReviewActions review={review} onChange={replace} />} />
          ))}
        </Card>
      )}

      {cursor && (
        <Button variant="outline" onClick={loadMore} isLoading={isFetching} className="w-full sm:w-fit">
          আরও দেখুন
        </Button>
      )}
    </>
  );
};

export default MistriReviewsPage;
