"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Flag, MessageSquareReply, Star } from "lucide-react";
import { toast } from "sonner";
import { ReviewItem, Stars } from "@/components/provider/ReviewParts";
import { useProviderPortal } from "@/components/provider/ProviderPortal";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import Tabs from "@/components/ui/Tabs";
import Skeleton from "@/components/ui/Skeleton";
import Textarea from "@/components/ui/Textarea";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { portalNumber, textPicker } from "@/lib/portals/portalText";

// মিস্ত্রির বোতাম — একবার জবাব, ভুয়া মনে হলে জানানো
const ReviewActions = ({ review, onChange }) => {
  const [mode, setMode] = useState(null);
  const [text, setText] = useState("");
  const portal = useProviderPortal();
  const t = textPicker(portal.lang);
  const [reply, { isLoading: isReplying }] = portal.useReply();
  const [flag, { isLoading: isFlagging }] = portal.useFlag();

  const handleSend = async () => {
    try {
      if (mode === "reply") {
        const { data } = await reply({ id: review._id, text }).unwrap();
        onChange({ ...review, reply: data.reply });
        toast.success(t("জবাব দেওয়া হয়েছে", "Reply posted"));
      } else {
        await flag({ id: review._id, note: text }).unwrap();
        onChange({ ...review, isFlagged: true });
        toast.success(t("জানানো হয়েছে — Grihox দেখবে", "Reported — Grihox will review it"));
      }
      setMode(null);
      setText("");
    } catch (err) {
      toast.error(getErrorMessage(err, t("হয়নি। আবার চেষ্টা করুন।", "Something went wrong. Please try again.")));
    }
  };

  if (mode) {
    return (
      <div className="flex flex-col gap-2">
        <Textarea
          id={`reviewAction-${review._id}`}
          label={mode === "reply" ? t("আপনার জবাব (একবারই দেওয়া যায়, সবাই দেখবেন)", "Your reply (one reply only, visible to everyone)") : t("কেন ভুয়া মনে হচ্ছে?", "Why does it look fake?")}
          rows={2}
          maxLength={300}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="flex gap-2">
          <Button size="sm" onClick={handleSend} isLoading={isReplying || isFlagging} disabled={mode === "reply" && !text.trim()}>
            {t("পাঠান", "Send")}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setMode(null)}>
            {t("বাতিল", "Cancel")}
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
          {t("জবাব দিন", "Reply")}
        </Button>
      )}
      {review.isFlagged ? (
        <span className="inline-flex items-center gap-1 text-xs text-muted">
          <Flag className="h-3.5 w-3.5" aria-hidden="true" />
          {t("Grihox-কে জানানো হয়েছে", "Reported to Grihox")}
        </span>
      ) : (
        <Button size="sm" variant="ghost" onClick={() => setMode("flag")}>
          <Flag className="h-4 w-4" aria-hidden="true" />
          {t("ভুয়া মনে হচ্ছে?", "Looks fake?")}
        </Button>
      )}
    </div>
  );
};

// গ্রাহকের রেটিং — নতুন আগে, ১০টা করে
const ReviewsBody = () => {
  const portal = useProviderPortal();
  const t = textPicker(portal.lang);
  const { data: mine } = portal.useProfile();
  const profile = mine?.data;
  const [load, { isFetching }] = portal.useLazyReviews();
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
      {profile && (
        <Card className="flex flex-wrap items-center gap-4">
          <span className="text-4xl font-bold">{profile.ratingCount ? portalNumber(portal.lang, profile.ratingAvg.toFixed(1)) : "—"}</span>
          <span className="flex flex-col gap-1">
            <Stars value={profile.ratingAvg} size="h-5 w-5" lang={portal.lang} />
            <span className="text-sm text-muted">{profile.ratingCount ? t(`${portalNumber("bn", profile.ratingCount)} জন রেটিং দিয়েছেন`, `${profile.ratingCount} ${profile.ratingCount === 1 ? "rating" : "ratings"}`) : t("এখনো রেটিং নেই", "No ratings yet")}</span>
          </span>
        </Card>
      )}

      {reviews === null ? (
        <Skeleton className="h-40 w-full" />
      ) : reviews.length === 0 ? (
        <EmptyState icon={Star} title={t("এখনো রিভিউ নেই", "No reviews yet")} description={t("কাজ শেষে গ্রাহককে বলুন আপনার পাতায় গিয়ে রেটিং দিতে। ভালো রেটিং থাকলে খোঁজায় বেশি বিশ্বাস পাবেন।", "After a job, ask your client to rate you on your page. Good ratings build trust in search.")} />
      ) : (
        <Card data-my-reviews className="divide-y divide-border">
          {reviews.map((review) => (
            <ReviewItem key={review._id} review={review} replyLabel={t("আপনার জবাব", "Your reply")} lang={portal.lang} footer={<ReviewActions review={review} onChange={replace} />} />
          ))}
        </Card>
      )}

      {cursor && (
        <Button variant="outline" onClick={loadMore} isLoading={isFetching} className="w-full sm:w-fit">
          {t("আরও দেখুন", "Load more")}
        </Button>
      )}
    </>
  );
};

// tab সহ — কোন tab খোলা, তা link এর ?tab= এ; পাতাকে Suspense এর ভেতরে রাখতে হয়
const TabbedReviews = ({ extraTabs, t }) => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const tabs = [{ value: "reviews", label: t("রিভিউ", "Reviews") }, ...extraTabs];
  const requested = searchParams.get("tab");
  const active = tabs.some(({ value }) => value === requested) ? requested : "reviews";
  const extra = extraTabs.find(({ value }) => value === active);
  return (
    <>
      <Tabs tabs={tabs} active={active} label={t("রেটিং ও রিভিউ", "Ratings & Reviews")} onChange={(value) => router.replace(`${pathname}?tab=${value}`, { scroll: false })} />
      {extra ? extra.content : <ReviewsBody />}
    </>
  );
};

// extraTabs — থাকলে উপরে tab (Reviews · …)
const ReviewsPage = ({ extraTabs = null }) => {
  const portal = useProviderPortal();
  const t = textPicker(portal.lang);
  return (
    <>
      <PageHeader title={t("রেটিং ও রিভিউ", "Ratings & Reviews")} description={t("যাঁরা আপনার নম্বর দেখে কাজ করিয়েছেন, শুধু তাঁরাই রেটিং দিতে পারেন।", "Only people who viewed your number and worked with you can rate you.")} />
      {extraTabs ? <TabbedReviews extraTabs={extraTabs} t={t} /> : <ReviewsBody />}
    </>
  );
};

export default ReviewsPage;
