"use client";

import { use, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BadgeCheck, Briefcase, CheckCircle2, ExternalLink, Images, MessageCircle, Phone, Scale, Search, Star, UserX, Zap } from "lucide-react";
import { toast } from "sonner";
import { RatingCard } from "@/components/booking/BookingActions";
import ResponseCompare from "@/components/job/ResponseCompare";
import { MistriAvatar } from "@/components/mistri/MistriCard";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Skeleton from "@/components/ui/Skeleton";
import { dayStartOf } from "@/lib/bookingOptions";
import { cn } from "@/lib/cn";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { JOB_STATUS, MAX_RESPONSES, comeText, kmText, whenText } from "@/lib/jobOptions";
import { mistriPath, whatsappLink } from "@/lib/mistriOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useCloseJobPostMutation, useContactJobMistriMutation, useGetMyJobPostQuery, useHireJobMistriMutation, useOpenJobToAllMutation, useRateJobPostMutation, useReportJobNoShowMutation } from "@/redux/features/job/jobApi";
import { useSocketEvent } from "@/socket/useSocketEvent";

const DAY_MS = 24 * 60 * 60 * 1000;

const run = async (work, success, fallback) => {
  try {
    await work();
    toast.success(success);
    return true;
  } catch (err) {
    toast.error(getErrorMessage(err, fallback));
    return false;
  }
};

// কেন ভালো মিল — দ্রুত সাড়া, কাগজ যাচাই, কাজের ছবি দেখিয়েছেন (engineer আর গাড়ির চিহ্নের মতো)
const ResponseTags = ({ response }) => {
  const { tags = {}, mistri } = response;
  if (!tags.fast && !tags.photos && !mistri.isVerified) return null;
  return (
    <p data-response-tags className="flex flex-wrap gap-1.5">
      {tags.fast && (
        <span data-response-tag="fast" className="inline-flex items-center gap-1 rounded-md bg-warning-soft px-2 py-0.5 text-xs font-semibold text-warning-foreground">
          <Zap className="h-3.5 w-3.5" aria-hidden="true" />
          দ্রুত সাড়া দিয়েছেন
        </span>
      )}
      {mistri.isVerified && (
        <span data-response-tag="verified" className="inline-flex items-center gap-1 rounded-md bg-success-soft px-2 py-0.5 text-xs font-semibold text-success-foreground">
          <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
          কাগজ যাচাই করা
        </span>
      )}
      {tags.photos && (
        <span data-response-tag="photos" className="inline-flex items-center gap-1 rounded-md bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary">
          <Images className="h-3.5 w-3.5" aria-hidden="true" />
          {tags.sameWork ? "একই কাজের ছবি দেখিয়েছেন" : "কাজের ছবি দেখিয়েছেন"}
        </span>
      )}
    </p>
  );
};

// একজন মিস্ত্রির সাড়া — পরিচয়, চিহ্ন, ছোট লেখা, কবে আসবেন; যোগাযোগের পরে নম্বর, কাজ দেওয়া, "আসেননি"
const ResponseCard = ({ post, response, canContact, now, onAction }) => {
  const { mistri } = response;
  const isContacted = Boolean(response.contactedAt);
  const isOpen = post.status === "open";
  const inNoShowWindow = now <= dayStartOf(post.day) + 3 * DAY_MS;

  return (
    <Card data-job-response={mistri.name} className={cn("flex flex-col gap-3", response.status === "hired" && "border-2 border-success")}>
      <div className="flex items-start gap-3">
        <MistriAvatar photo={mistri.photo} name={mistri.name} size="h-14 w-14 text-lg" />
        <div className="min-w-0 flex-1">
          <Link href={mistriPath(mistri)} target="_blank" data-response-profile className="flex w-fit items-center gap-1.5 font-bold wrap-break-word hover:text-primary hover:underline">
            {mistri.name}
            {mistri.isVerified && <BadgeCheck className="h-4 w-4 shrink-0 text-primary" aria-label="যাচাই করা" />}
            <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted" aria-label="প্রোফাইল দেখুন (নতুন tab)" />
          </Link>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted">
            <span className="flex items-center gap-0.5">
              <Star className="h-3.5 w-3.5 fill-warning text-warning" aria-hidden="true" />
              {mistri.ratingCount ? `${toBanglaNumber(mistri.ratingAvg.toFixed(1))} (${toBanglaNumber(mistri.ratingCount)})` : "নতুন"}
            </span>
            {mistri.jobsHired > 0 && <span>· Grihox এ {toBanglaNumber(mistri.jobsHired)}টা কাজ</span>}
            {mistri.experienceYears ? <span>· {toBanglaNumber(mistri.experienceYears)} বছরের অভিজ্ঞতা</span> : null}
            {response.distance !== null && <span>· {kmText(response.distance)}</span>}
          </p>
        </div>
        {response.status === "hired" && <span className="shrink-0 rounded-full bg-success-soft px-2.5 py-0.5 text-xs font-semibold text-success-foreground">কাজ দিয়েছেন</span>}
      </div>

      {response.status !== "hired" && <ResponseTags response={response} />}

      <div className="rounded-xl bg-background px-3 py-2 text-sm">
        <p className="font-medium">
          {comeText(response.comeWhen)}
          {mistri.visitCharge !== null && mistri.visitCharge !== undefined && <span data-visit-charge className="font-normal text-muted"> · ভিজিট চার্জ ৳{toBanglaNumber(mistri.visitCharge.toLocaleString("en-IN"))}</span>}
        </p>
        {response.note && <p className="mt-0.5 wrap-break-word text-muted">&ldquo;{response.note}&rdquo;</p>}
      </div>

      {/* মিস্ত্রির দেখানো নিজের কাজের ছবি */}
      {response.photos?.length > 0 && (
        <div data-response-photos className="flex flex-col gap-1.5">
          <p className="text-xs font-semibold text-muted">এমন কাজ আগে করেছেন:</p>
          <div className="flex gap-2 overflow-x-auto">
            {response.photos.map((url) => (
              <a key={url} href={url} target="_blank" rel="noreferrer" className="shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url.replace("/upload/", "/upload/c_fill,w_240,h_240,q_auto,f_auto/")} alt="মিস্ত্রির আগের কাজ" loading="lazy" className="h-20 w-20 rounded-lg object-cover" />
              </a>
            ))}
          </div>
        </div>
      )}

      {isContacted ? (
        <div className="flex flex-col gap-2">
          <div className="flex flex-col gap-2 sm:flex-row">
            <a href={`tel:${mistri.phone}`} data-job-call={mistri.name} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">
              <Phone className="h-4 w-4" aria-hidden="true" />
              {mistri.phone}
            </a>
            <a href={whatsappLink(mistri.whatsapp || mistri.phone, `আসসালামু আলাইকুম, Grihox এ আপনার সাড়া দেখলাম — ${post.workTypeName}, ${post.areaName}`)} target="_blank" rel="noreferrer" className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 text-sm font-semibold hover:bg-background">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp
            </a>
          </div>
          <div className="flex flex-wrap gap-2">
            {isOpen && response.status === "active" && (
              <Button size="sm" variant="secondary" onClick={() => onAction("hire", response)} data-job-hire={mistri.name}>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                এঁকে কাজ দিয়েছি
              </Button>
            )}
            {!response.noShowAt && inNoShowWindow && (
              <Button size="sm" variant="ghost" className="text-danger!" onClick={() => onAction("noshow", response)} data-job-noshow={mistri.name}>
                <UserX className="h-4 w-4" aria-hidden="true" />
                আসেননি
              </Button>
            )}
            {response.noShowAt && <span className="text-xs text-danger">আপনি জানিয়েছেন — আসেননি</span>}
          </div>
        </div>
      ) : (
        isOpen && (
          <Button onClick={() => onAction("contact", response)} disabled={!canContact} data-job-contact={mistri.name} className="w-full sm:w-fit">
            <Phone className="h-4 w-4" aria-hidden="true" />
            যোগাযোগ করুন
          </Button>
        )
      )}
    </Card>
  );
};

const CONFIRM = {
  contact: { title: "যোগাযোগ করবেন?", message: (name, left) => `${name} আপনার নাম, নম্বর আর পুরো ঠিকানা পাবেন, আপনিও তাঁর নম্বর পাবেন। এই পোস্টে আরও ${toBanglaNumber(left)} জনের সাথে যোগাযোগ করা যাবে।`, label: "হ্যাঁ, নম্বর নিন" },
  hire: { title: "এঁকে কাজ দিয়েছেন?", message: (name) => `পোস্ট বন্ধ হবে, অন্য মিস্ত্রিরা খবর পাবেন। কাজের পরে ${name}-কে রেটিং দিতে পারবেন।`, label: "হ্যাঁ, কাজ দিয়েছি" },
  noshow: { title: "মিস্ত্রি আসেননি?", message: (name) => `${name} কথা দিয়েও আসেননি — এটা তাঁর হিসাবে দাগ হিসেবে থাকবে। ভুল হলে চাপবেন না।`, label: "হ্যাঁ, আসেননি" },
  close: { title: "পোস্ট বন্ধ করবেন?", message: () => "আর কেউ সাড়া দিতে পারবেন না। যাঁদের নম্বর নিয়েছেন তাঁদের সাথে কথা বলতে পারবেন।", label: "হ্যাঁ, বন্ধ করুন" },
};

// আমার একটা মিস্ত্রি পোস্ট — কাজ, সাড়া দেওয়া মিস্ত্রিরা, যোগাযোগ (৩ জন পর্যন্ত), কাজ দেওয়া, রেটিং
const JobPostPage = ({ params }) => {
  const { code } = use(params);
  const { data, isLoading, error, refetch } = useGetMyJobPostQuery(code, { pollingInterval: 60000 });
  const [contact, { isLoading: isContacting }] = useContactJobMistriMutation();
  const [hire, { isLoading: isHiring }] = useHireJobMistriMutation();
  const [noShow, { isLoading: isReporting }] = useReportJobNoShowMutation();
  const [close, { isLoading: isClosing }] = useCloseJobPostMutation();
  const [rate, { isLoading: isRating }] = useRateJobPostMutation();
  const [openToAll, { isLoading: isOpening }] = useOpenJobToAllMutation();
  const [confirm, setConfirm] = useState(null);
  const [isComparing, setIsComparing] = useState(false);
  const [now] = useState(() => Date.now());
  const post = data?.data;

  useSocketEvent("job", (payload) => payload?.code === code && refetch());

  if (isLoading) return <Skeleton className="h-64 w-full" />;
  if (error || !post) return <p className="text-sm text-danger">পোস্ট পাওয়া যায়নি।</p>;
  const sendToAll = () => run(() => openToAll(code).unwrap(), "সবার কাছে পাঠানো হয়েছে — কাছের মিস্ত্রিরা খবর পাচ্ছেন", "হয়নি।");

  const status = JOB_STATUS[post.status] ?? JOB_STATUS.open;
  const isOpen = post.status === "open";
  const contactsLeft = post.maxContacts - post.contactCount;
  const hired = post.responses.find(({ status: responseStatus }) => responseStatus === "hired");
  const shown = post.status === "hired" ? post.responses.filter(({ status: responseStatus, contactedAt }) => responseStatus === "hired" || contactedAt) : post.responses;
  const isQuietUrgent = isOpen && post.when === "today" && post.responses.length === 0 && now - new Date(post.createdAt).getTime() > 10 * 60 * 1000;
  const [lng, lat] = post.location.coordinates;
  const searchLink = `/find-mistri?${new URLSearchParams({ work: post.workType, lat, lng, place: post.areaName })}`;

  const handleConfirm = async () => {
    const { kind, response } = confirm;
    const works = {
      contact: () => run(() => contact({ code, responseId: response._id }).unwrap(), "নম্বর দেখা যাচ্ছে — ফোন করুন", "হয়নি।"),
      hire: () => run(() => hire({ code, responseId: response._id }).unwrap(), "কাজ দেওয়া হয়েছে", "হয়নি।"),
      noshow: () => run(() => noShow({ code, responseId: response._id }).unwrap(), "জানানো হয়েছে", "হয়নি।"),
      close: () => run(() => close(code).unwrap(), "পোস্ট বন্ধ হয়েছে", "হয়নি।"),
    };
    if (await works[kind]()) setConfirm(null);
  };

  return (
    <>
      <Link href="/booking" className="flex w-fit items-center gap-1 text-sm font-semibold text-primary hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        আমার বুকিং
      </Link>

      <Card data-job-detail className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="flex items-center gap-2 text-lg font-bold wrap-break-word">
            <Briefcase className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
            {post.workTypeName} · {post.areaName}
          </h1>
          <span data-job-status={post.status} className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", status.tone)}>
            {status.label}
          </span>
        </div>
        <p className="text-sm text-muted">{whenText(post)}</p>
        <p className="text-sm wrap-break-word whitespace-pre-wrap">{post.description}</p>
        {post.photos.length > 0 && (
          <div className="flex gap-2 overflow-x-auto">
            {post.photos.map((photo) => (
              <a key={photo.publicId} href={photo.url} target="_blank" rel="noreferrer" className="shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.url} alt="" className="h-20 w-20 rounded-xl object-cover" />
              </a>
            ))}
          </div>
        )}
      </Card>

      {post.direct && isOpen && !post.direct.noReply && post.responses.length === 0 && (
        <p data-job-direct className="rounded-xl bg-primary-soft px-4 py-3 text-sm text-primary">
          শুধু {post.direct.name} কে পাঠানো হয়েছে — সাড়া দিলে এখানে দেখাবে। ৬ ঘণ্টায় সাড়া না এলে কাছের ৩ জন Pro দেখাব।
        </p>
      )}

      {post.direct?.noReply && (
        <Card data-job-fallback className="flex flex-col gap-3">
          <div>
            <h2 className="text-base font-bold">{post.direct.name} ৬ ঘণ্টায় সাড়া দেননি</h2>
            <p className="text-sm text-muted">কাছের এই Pro মিস্ত্রিদের সরাসরি ফোন করতে পারেন, বা কাজটা সবার কাছে পাঠান।</p>
          </div>
          {post.direct.suggestions.length > 0 && (
            <ul className="flex flex-col divide-y divide-border">
              {post.direct.suggestions.map((mistri) => (
                <li key={mistri.code} data-suggested-pro={mistri.code} className="flex items-center gap-3 py-2.5">
                  <MistriAvatar photo={mistri.photo} name={mistri.name} size="h-10 w-10 text-sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{mistri.name}</p>
                    <p className="text-xs text-muted">
                      {mistri.ratingCount ? `★ ${toBanglaNumber(mistri.ratingAvg.toFixed(1))} · ` : ""}
                      {kmText(mistri.distance)}
                    </p>
                  </div>
                  <Link href={mistriPath(mistri)} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-primary px-3 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    দেখুন ও ফোন
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Button data-job-open-all variant="secondary" onClick={sendToAll} disabled={isOpening}>
            <Search className="h-4 w-4" aria-hidden="true" />
            সবার কাছে পাঠান
          </Button>
        </Card>
      )}

      {isOpen && !(post.direct && post.responses.length === 0) && (
        <p data-job-hint className="rounded-xl bg-primary-soft px-4 py-3 text-sm text-primary">
          {post.responses.length
            ? `${toBanglaNumber(post.responses.length)}/${toBanglaNumber(MAX_RESPONSES)} জন সাড়া দিয়েছেন — সবচেয়ে ভালো মিল আগে সাজানো। আরও ${toBanglaNumber(contactsLeft)} জনের সাথে যোগাযোগ করতে পারবেন, দাম ফোনে ঠিক করুন।`
            : "কাছের মিস্ত্রিরা খবর পেয়েছেন — কেউ সাড়া দিলে এখানে দেখাবে, ইমেইলেও জানাব।"}
        </p>
      )}

      {isQuietUrgent && (
        <Card data-job-urgent className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <p className="min-w-0 flex-1 text-sm">জরুরি কাজ? সাড়ার অপেক্ষা না করে কাছের মিস্ত্রিকে নিজে ফোন করুন।</p>
          <Link href={searchLink} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 text-sm font-semibold hover:bg-background">
            <Search className="h-4 w-4" aria-hidden="true" />
            সরাসরি খুঁজুন
          </Link>
        </Card>
      )}

      {hired && !post.ratedAt && <RatingCard name={hired.mistri.name} isLoading={isRating} onSubmit={(body) => run(() => rate({ code, ...body }).unwrap(), "ধন্যবাদ! রেটিং দেওয়া হয়েছে", "দেওয়া যায়নি।")} />}

      {isOpen && post.responses.length > 1 && (
        <button type="button" data-response-compare-open onClick={() => setIsComparing(true)} className="inline-flex min-h-10 w-fit items-center gap-1.5 self-end rounded-lg border border-primary/15 bg-primary-soft/70 px-4 text-sm font-semibold text-primary hover:bg-primary-soft">
          <Scale className="h-4 w-4" aria-hidden="true" />
          সব সাড়া তুলনা করুন
        </button>
      )}

      <div data-job-responses className="flex flex-col gap-3">
        {shown.map((response) => (
          <ResponseCard key={response._id} post={post} response={response} canContact={contactsLeft > 0} now={now} onAction={(kind, picked) => setConfirm({ kind, response: picked })} />
        ))}
      </div>

      {isOpen && (
        <Button variant="ghost" className="w-fit self-center text-danger!" onClick={() => setConfirm({ kind: "close" })} data-job-close>
          পোস্ট বন্ধ করুন
        </Button>
      )}

      {isComparing && (
        <ResponseCompare
          responses={post.responses}
          canContact={contactsLeft > 0}
          isOpen={isOpen}
          onContact={(response) => {
            setIsComparing(false);
            setConfirm({ kind: "contact", response });
          }}
          onClose={() => setIsComparing(false)}
        />
      )}
      {confirm && (
        <ConfirmDialog
          title={CONFIRM[confirm.kind].title}
          message={CONFIRM[confirm.kind].message(confirm.response?.mistri.name, contactsLeft - 1)}
          confirmLabel={CONFIRM[confirm.kind].label}
          isLoading={isContacting || isHiring || isReporting || isClosing}
          onConfirm={handleConfirm}
          onClose={() => setConfirm(null)}
        />
      )}
    </>
  );
};

export default JobPostPage;
