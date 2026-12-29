"use client";

import { use, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BadgeCheck, Building2, CheckCircle2, FolderKanban, MessageCircle, Phone, Star, Zap } from "lucide-react";
import { toast } from "sonner";
import { RatingCard } from "@/components/booking/BookingActions";
import ProjectCard from "@/components/engineer/ProjectCard";
import { MistriAvatar } from "@/components/mistri/MistriCard";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Skeleton from "@/components/ui/Skeleton";
import { BUDGETS, BUILD_STATUS, MAX_RESPONSES, START_WHEN, labelOf } from "@/lib/buildOptions";
import { cn } from "@/lib/cn";
import { engineerPath, typesText } from "@/lib/engineerOptions";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { whatsappLink } from "@/lib/mistriOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useCloseBuildPostMutation, useContactBuildProviderMutation, useGetMyBuildPostQuery, useHireBuildProviderMutation, useOpenBuildToAllMutation, useRateBuildPostMutation } from "@/redux/features/build/buildApi";
import { useSocketEvent } from "@/socket/useSocketEvent";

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

// একজনের সাড়া — পরিচয়, লেখা, দেখানো প্রকল্প; যোগাযোগের পরে নম্বর আর "কাজ দিয়েছি"
const ResponseCard = ({ post, response, canContact, onAction }) => {
  const { provider } = response;
  const isContacted = Boolean(response.contactedAt);
  const isOpen = post.status === "open";

  return (
    <Card data-build-response={provider.name} className={cn("flex flex-col gap-3", response.status === "hired" && "border-2 border-success")}>
      <div className="flex items-start gap-3">
        <MistriAvatar photo={provider.photo} name={provider.name} size="h-14 w-14 text-lg" />
        <div className="min-w-0 flex-1">
          <Link href={engineerPath(provider)} target="_blank" className="flex items-center gap-1.5 font-bold wrap-break-word hover:underline">
            {provider.name}
            {provider.isVerified && <BadgeCheck className="h-4 w-4 shrink-0 text-success" aria-label="যাচাই করা" />}
          </Link>
          <p className="text-xs text-muted">
            {provider.kind === "company" ? "প্রতিষ্ঠান" : "একক"} · {typesText(provider.types)}
          </p>
          <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted">
            <span className="flex items-center gap-0.5">
              <Star className="h-3.5 w-3.5 fill-warning text-warning" aria-hidden="true" />
              {provider.ratingCount ? `${toBanglaNumber(provider.ratingAvg.toFixed(1))} (${toBanglaNumber(provider.ratingCount)})` : "নতুন"}
            </span>
            <span className="flex items-center gap-0.5">
              <FolderKanban className="h-3.5 w-3.5" aria-hidden="true" />
              {toBanglaNumber(provider.projectCount)}টা প্রকল্প
            </span>
            {provider.experienceYears ? <span>· {toBanglaNumber(provider.experienceYears)} বছর</span> : null}
          </p>
        </div>
        {response.status === "hired" && <span className="shrink-0 rounded-full bg-success-soft px-2.5 py-0.5 text-xs font-semibold text-success-foreground">কাজ দিয়েছেন</span>}
      </div>

      {/* কেন ভালো মিল — দ্রুত সাড়া, যাচাই করা, একই ধরনের কাজ */}
      {(response.tags?.fast || response.tags?.similar || provider.isVerified) && (
        <p data-build-tags className="flex flex-wrap gap-1.5">
          {response.tags?.fast && (
            <span className="inline-flex items-center gap-1 rounded-md bg-warning-soft px-2 py-0.5 text-xs font-semibold text-warning-foreground">
              <Zap className="h-3.5 w-3.5" aria-hidden="true" />
              দ্রুত সাড়া দিয়েছেন
            </span>
          )}
          {provider.isVerified && (
            <span className="inline-flex items-center gap-1 rounded-md bg-success-soft px-2 py-0.5 text-xs font-semibold text-success-foreground">
              <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
              কাগজ যাচাই করা
            </span>
          )}
          {response.tags?.similar && (
            <span className="inline-flex items-center gap-1 rounded-md bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary">
              <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
              একই ধরনের কাজ দেখিয়েছেন
            </span>
          )}
        </p>
      )}

      {response.note && <p className="rounded-xl bg-background px-3 py-2 text-sm wrap-break-word">&ldquo;{response.note}&rdquo;</p>}

      {response.projects.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold text-muted">এমন কাজ আগে করেছেন:</p>
          <div className="grid gap-2 sm:grid-cols-3">
            {response.projects.map((project) => (
              <ProjectCard key={project.code} provider={provider} project={project} />
            ))}
          </div>
        </div>
      )}

      {isContacted ? (
        <div className="flex flex-col gap-2">
          <div className="flex flex-col gap-2 sm:flex-row">
            <a href={`tel:${provider.phone}`} data-build-call={provider.name} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">
              <Phone className="h-4 w-4" aria-hidden="true" />
              {provider.phone}
            </a>
            <a href={whatsappLink(provider.whatsapp || provider.phone, `আসসালামু আলাইকুম, Grihox এ আমার প্রকল্পে আপনার সাড়া দেখলাম — ${post.needName}, ${post.areaName}`)} target="_blank" rel="noreferrer" className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 text-sm font-semibold hover:bg-background">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp
            </a>
          </div>
          {isOpen && response.status === "active" && (
            <Button size="sm" variant="secondary" className="w-fit" onClick={() => onAction("hire", response)} data-build-hire={provider.name}>
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              এঁকে কাজ দিয়েছি
            </Button>
          )}
        </div>
      ) : (
        isOpen && (
          <Button onClick={() => onAction("contact", response)} disabled={!canContact} data-build-contact={provider.name} className="w-full sm:w-fit">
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
  hire: { title: "এঁকে কাজ দিয়েছেন?", message: (name) => `পোস্ট বন্ধ হবে, অন্যরা খবর পাবেন। পরে ${name}-কে রেটিং দিতে পারবেন।`, label: "হ্যাঁ, কাজ দিয়েছি" },
  close: { title: "পোস্ট বন্ধ করবেন?", message: () => "আর কেউ সাড়া দিতে পারবেন না। যাঁদের নম্বর নিয়েছেন তাঁদের সাথে কথা বলতে পারবেন।", label: "হ্যাঁ, বন্ধ করুন" },
};

// আমার একটা প্রকল্প পোস্ট — আগ্রহীরা, তাঁদের কাজ, যোগাযোগ (৫ জন পর্যন্ত), কাজ দেওয়া, রেটিং
const BuildPostPage = ({ params }) => {
  const { code } = use(params);
  const { data, isLoading, error, refetch } = useGetMyBuildPostQuery(code, { pollingInterval: 120000 });
  const [contact, { isLoading: isContacting }] = useContactBuildProviderMutation();
  const [hire, { isLoading: isHiring }] = useHireBuildProviderMutation();
  const [close, { isLoading: isClosing }] = useCloseBuildPostMutation();
  const [openToAll, { isLoading: isOpening }] = useOpenBuildToAllMutation();
  const [rate, { isLoading: isRating }] = useRateBuildPostMutation();
  const [confirm, setConfirm] = useState(null);
  const post = data?.data;

  useSocketEvent("build", (payload) => payload?.code === code && refetch());

  if (isLoading) return <Skeleton className="h-64 w-full" />;
  if (error || !post) return <p className="text-sm text-danger">পোস্ট পাওয়া যায়নি।</p>;

  const status = BUILD_STATUS[post.status] ?? BUILD_STATUS.open;
  const isOpen = post.status === "open";
  const contactsLeft = post.maxContacts - (post.contactCount ?? 0);
  const hired = post.responses.find(({ status: responseStatus }) => responseStatus === "hired");
  const shown = post.status === "hired" ? post.responses.filter(({ status: responseStatus, contactedAt }) => responseStatus === "hired" || contactedAt) : post.responses;

  const handleConfirm = async () => {
    const { kind, response } = confirm;
    const works = {
      contact: () => run(() => contact({ code, responseId: response._id }).unwrap(), "নম্বর দেখা যাচ্ছে — ফোন করুন", "হয়নি।"),
      hire: () => run(() => hire({ code, responseId: response._id }).unwrap(), "কাজ দেওয়া হয়েছে", "হয়নি।"),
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

      <Card data-build-detail className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-lg font-bold wrap-break-word">
            {post.needName} · {post.areaName}, {post.district}
          </h1>
          <span data-build-status={post.status} className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", status.tone)}>
            {status.label}
          </span>
        </div>
        <p className="text-sm text-muted">
          {[post.landKatha ? `${toBanglaNumber(post.landKatha)} কাঠা` : "", post.floors ? `${toBanglaNumber(post.floors)} তলা` : "", labelOf(START_WHEN, post.startWhen), post.budget ? labelOf(BUDGETS, post.budget) : ""].filter(Boolean).join(" · ")}
        </p>
        <p className="text-xs text-muted">খবর যাচ্ছে: {typesText(post.types)}</p>
        <p className="text-sm wrap-break-word whitespace-pre-wrap">{post.description}</p>
      </Card>

      {post.direct && isOpen && !post.direct.noReply && post.responses.length === 0 && (
        <p data-build-direct className="rounded-xl bg-primary-soft px-4 py-3 text-sm text-primary">
          শুধু {post.direct.name} কে পাঠানো হয়েছে — সাড়া দিলে এখানে দেখাবে। ৬ ঘণ্টায় সাড়া না এলে আপনার জেলার ৩ জন Pro দেখাব।
        </p>
      )}

      {post.direct?.noReply && (
        <Card data-build-fallback className="flex flex-col gap-3">
          <div>
            <h2 className="text-base font-bold">{post.direct.name} ৬ ঘণ্টায় সাড়া দেননি</h2>
            <p className="text-sm text-muted">আপনার জেলার এই Pro প্রতিষ্ঠানগুলোর কাজ দেখে সরাসরি যোগাযোগ করতে পারেন, বা প্রকল্পটা সবার কাছে পাঠান।</p>
          </div>
          {post.direct.suggestions.length > 0 && (
            <ul className="flex flex-col divide-y divide-border">
              {post.direct.suggestions.map((provider) => (
                <li key={provider.code} data-suggested-pro={provider.code} className="flex items-center gap-3 py-2.5">
                  <MistriAvatar photo={provider.photo} name={provider.name} size="h-10 w-10 text-sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{provider.name}</p>
                    <p className="text-xs text-muted">
                      {provider.ratingCount ? `★ ${toBanglaNumber(provider.ratingAvg.toFixed(1))} · ` : ""}
                      {toBanglaNumber(provider.projectCount)}টা কাজ
                    </p>
                  </div>
                  <Link href={engineerPath(provider)} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-primary px-3 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    কাজ দেখুন ও ফোন
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Button data-build-open-all variant="secondary" disabled={isOpening} onClick={() => run(() => openToAll(code).unwrap(), "সবার কাছে পাঠানো হয়েছে — মিলে যাওয়া প্রতিষ্ঠানেরা খবর পাচ্ছেন", "হয়নি।")}>
            <Building2 className="h-4 w-4" aria-hidden="true" />
            সবার কাছে পাঠান
          </Button>
        </Card>
      )}

      {isOpen && !(post.direct && post.responses.length === 0) && (
        <p data-build-hint className="rounded-xl bg-primary-soft px-4 py-3 text-sm text-primary">
          {post.responses.length
            ? `${toBanglaNumber(post.responses.length)} জন আগ্রহী (সর্বোচ্চ ${toBanglaNumber(MAX_RESPONSES)} জন) — সবচেয়ে ভালো মিল আগে সাজানো। আগের কাজ দেখে যোগাযোগ করুন — আরও ${toBanglaNumber(contactsLeft)} জনের সাথে পারবেন।`
            : `মিলে যাওয়া সব ইঞ্জিনিয়ার ও প্রতিষ্ঠান সাথে সাথে খবর পেয়েছেন — প্রথম ${toBanglaNumber(MAX_RESPONSES)} জন সাড়া দিতে পারবেন। কেউ সাড়া দিলে এখানে দেখাবে, ইমেইলেও জানাব। পোস্ট ৩০ দিন খোলা থাকবে।`}
        </p>
      )}

      {hired && !post.ratedAt && <RatingCard name={hired.provider.name} isLoading={isRating} onSubmit={(body) => run(() => rate({ code, ...body }).unwrap(), "ধন্যবাদ! রেটিং দেওয়া হয়েছে", "দেওয়া যায়নি।")} />}

      <div data-build-responses className="flex flex-col gap-3">
        {shown.map((response) => (
          <ResponseCard key={response._id} post={post} response={response} canContact={contactsLeft > 0} onAction={(kind, picked) => setConfirm({ kind, response: picked })} />
        ))}
      </div>

      {isOpen && (
        <Button variant="ghost" className="w-fit self-center text-danger!" onClick={() => setConfirm({ kind: "close" })} data-build-close>
          পোস্ট বন্ধ করুন
        </Button>
      )}

      {confirm && (
        <ConfirmDialog
          title={CONFIRM[confirm.kind].title}
          message={CONFIRM[confirm.kind].message(confirm.response?.provider.name, contactsLeft - 1)}
          confirmLabel={CONFIRM[confirm.kind].label}
          isLoading={isContacting || isHiring || isClosing}
          onConfirm={handleConfirm}
          onClose={() => setConfirm(null)}
        />
      )}
    </>
  );
};

export default BuildPostPage;
