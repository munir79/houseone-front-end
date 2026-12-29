"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarClock, FolderPlus, CalendarPlus, Flag, Hand, Layers, LandPlot, MapPin, MapPinned, MessageCircle, Pencil, Phone, Undo2, Wallet } from "lucide-react";
import { toast } from "sonner";
import { DaysLeft, NeedIcon, ResponseChip, SlotsBar, needNameEn } from "@/components/engineer/LeadParts";
import { RespondDrawer } from "@/components/engineer/RespondForm";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import PhotoGallery from "@/components/ui/PhotoGallery";
import Skeleton from "@/components/ui/Skeleton";
import { BUDGETS, START_WHEN, labelOfEn } from "@/lib/buildOptions";
import { cn } from "@/lib/cn";
import { ENGINEER_TYPES } from "@/lib/engineerOptions";
import { formatTimeAgo } from "@/lib/formatTimeAgo";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { whatsappLink } from "@/lib/mistriOptions";
import { useGetBuildPostForProviderQuery, useReportFakeBuildPostMutation, useWithdrawBuildResponseMutation } from "@/redux/features/build/buildApi";

const typeNameEn = (key) => ENGINEER_TYPES.find((type) => type.key === key)?.nameEn ?? key;
const dateOf = (value) => new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

// একটা তথ্যের ঘর — icon, নাম, মান
const Fact = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3 rounded-xl border border-border bg-surface p-3 shadow-input">
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
      <Icon className="h-4.5 w-4.5" aria-hidden="true" />
    </span>
    <span className="min-w-0">
      <span className="block text-xs font-medium text-muted">{label}</span>
      <span className="block text-sm font-semibold wrap-break-word">{value}</span>
    </span>
  </div>
);

const Section = ({ title, children }) => (
  <section className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card @xl:p-5">
    <h2 className="text-base font-bold">{title}</h2>
    {children}
  </section>
);

// একটা lead এর বিবরণ — পুরো পাতায় আর New Leads এর ডানের প্যানেলে একই
// পাতা: বাঁয়ে বিবরণ (তথ্য, লেখা, ছবি), ডানে সাড়ার বাক্স (scroll এ আটকে থাকে); ফোনে নিচে আটকানো বোতাম
// প্যানেল (isPane): এক কলাম, সাড়ার বাক্স উপরে
// গ্রাহক বাছলে সবুজ কার্ডে নাম, নম্বর, ঠিকানা, Google Maps
const LeadDetail = ({ code, isPane = false }) => {
  const { data, isLoading, error } = useGetBuildPostForProviderQuery(code, { pollingInterval: 300000 });
  const [withdraw, { isLoading: isWithdrawing }] = useWithdrawBuildResponseMutation();
  const [reportFake, { isLoading: isReporting }] = useReportFakeBuildPostMutation();
  const [drawer, setDrawer] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [now] = useState(() => Date.now());
  const post = data?.data;

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-40 w-full rounded-3xl" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }
  if (error || !post) return <p className="text-sm text-danger">{getErrorMessage(error, "Project not found.")}</p>;

  const mine = post.myResponse;
  const isOpen = post.status === "open";
  const canRespond = isOpen && !post.isFull && (!mine || mine.status === "withdrawn");
  const isWaiting = mine?.status === "active" && !mine.contactedAt;
  // package এর মাসের সীমা (থাকলে) আর অন্তত একটা প্রকল্প — না থাকলে সাড়ার বোতাম নয়
  const quota = post.responseQuota;
  const isQuotaUsed = Boolean(quota && quota.used >= quota.limit);
  const canSend = canRespond && post.hasProjects && !isQuotaUsed;
  const lead = { ...post, closesAt: post.closesAt ?? new Date(now).toISOString() };
  const place = [post.address, post.areaName, post.district].filter(Boolean).join(", ");

  const handleConfirm = async () => {
    try {
      if (confirm === "withdraw") await withdraw(code).unwrap();
      else await reportFake(code).unwrap();
      toast.success(confirm === "withdraw" ? "Response withdrawn" : "Reported — thank you");
      setConfirm(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "Something went wrong."));
    }
  };

  // ডানের বাক্স — অবস্থা অনুযায়ী
  const actionBox = (
    <div data-lead-action className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4 shadow-card @xl:p-5">
      <div className="flex flex-col gap-2">
        {isOpen && <DaysLeft closesAt={lead.closesAt} now={now} />}
        <SlotsBar count={post.responseCount} />
      </div>
      {canRespond && !post.hasProjects ? (
        // ফাঁকা প্রোফাইলে সাড়া নয় — আগে একটা প্রকল্প
        <div data-lead-needs-project className="flex flex-col gap-3">
          <div>
            <p className="font-bold">Add a project to respond</p>
            <p className="mt-0.5 text-sm text-muted">Clients choose by the work they see — add at least one finished project to your portfolio first.</p>
          </div>
          <Link href={`/engineer/projects?add=1&from=${post.code}`} data-lead-add-project className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-input hover:bg-primary-hover">
            <FolderPlus className="h-4 w-4" aria-hidden="true" />
            Add a project
          </Link>
        </div>
      ) : canRespond && isQuotaUsed ? (
        <div data-lead-quota-full className="flex flex-col gap-2 rounded-lg bg-warning-soft/70 p-3">
          <p className="font-bold text-warning-foreground">Monthly limit reached</p>
          <p className="text-sm text-warning-foreground">You have used all {quota.limit} responses for this month. Upgrade to respond to more leads (coming soon).</p>
        </div>
      ) : canRespond ? (
        <>
          <div>
            <p className="font-bold">Interested in this project?</p>
            <p className="mt-0.5 text-sm text-muted">Send a short note and 1–3 similar projects. No price or phone number needed.</p>
          </div>
          <button type="button" onClick={() => setDrawer("respond")} data-lead-respond-open className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-input transition-colors hover:bg-primary-hover">
            <Hand className="h-4 w-4" aria-hidden="true" />
            I&apos;m interested
          </button>
          {quota && (
            <p data-lead-quota className="text-center text-xs text-muted">
              This month: {quota.used} of {quota.limit} responses used
            </p>
          )}
        </>
      ) : mine && mine.status !== "withdrawn" ? (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <p className="font-bold">Your response</p>
            <ResponseChip status={mine.status} isContacted={Boolean(mine.contactedAt)} />
          </div>
          {mine.note ? <p className="rounded-lg bg-background px-3 py-2 text-sm wrap-break-word">&ldquo;{mine.note}&rdquo;</p> : <p className="text-sm text-muted">No note added.</p>}
          <p className="text-xs text-muted">{mine.projects.length === 1 ? "1 project shown" : `${mine.projects.length} projects shown`}</p>
          {isWaiting && (
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setDrawer("edit")} className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-primary/15 bg-primary-soft/70 text-sm font-semibold text-primary hover:bg-primary-soft">
                <Pencil className="h-4 w-4" aria-hidden="true" />
                Edit
              </button>
              <button type="button" onClick={() => setConfirm("withdraw")} data-build-withdraw className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-danger/20 bg-danger-soft/60 text-sm font-semibold text-danger hover:bg-danger-soft">
                <Undo2 className="h-4 w-4" aria-hidden="true" />
                Withdraw
              </button>
            </div>
          )}
        </div>
      ) : (
        <p className="rounded-lg bg-background px-3 py-2.5 text-sm text-muted">{!isOpen ? "This project is no longer open." : "This project already has enough responses."}</p>
      )}
    </div>
  );

  // পাশের menu জায়গা নেয় — পর্দার মাপ নয়, এই অংশের নিজের চওড়া ধরে সাজানো (@container)
  return (
    <div data-lead-page={code} className={cn("@container flex flex-col gap-4", canSend && !isPane && "pb-20 md:pb-0")}>

      {post.isDirect && (
        <p data-lead-direct className="rounded-xl bg-primary-soft px-4 py-2.5 text-sm font-semibold text-primary">
          Only for you — the client picked your profile and sent this project to you only. Reply within 6 hours.
        </p>
      )}
      {/* উপরে গাঢ় সবুজ — কী, কোথায়, কবে পোস্ট */}
      <section data-build-view className="relative isolate overflow-hidden rounded-3xl bg-linear-to-br from-sidebar via-sidebar to-sidebar-end p-4 shadow-card @xl:p-6">
        <div className="absolute -top-20 -right-12 -z-10 h-56 w-56 rounded-full bg-sidebar-accent/15 blur-3xl" aria-hidden="true" />
        <div className="flex items-start gap-3 @xl:gap-4">
          <span className="rounded-xl bg-surface p-0.5">
            <NeedIcon need={post.need} size="lg" />
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-bold text-sidebar-foreground @xl:text-2xl">{needNameEn(post.need)}</h1>
            <p className="mt-1 flex items-start gap-1 text-sm text-sidebar-foreground/80">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {post.areaName}, {post.district}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {post.types
                .filter((type) => ENGINEER_TYPES.some(({ key }) => key === type))
                .map((type) => (
                  <span key={type} className="rounded-md border border-sidebar-foreground/20 bg-sidebar-foreground/10 px-2 py-0.5 text-xs font-semibold text-sidebar-foreground">
                    {typeNameEn(type)}
                  </span>
                ))}
              <span className="rounded-md bg-sidebar-accent/20 px-2 py-0.5 text-xs font-semibold text-sidebar-accent">Posted {formatTimeAgo(post.createdAt)}</span>
            </div>
          </div>
        </div>
      </section>

      {post.contactPhone && (
        <section data-build-customer className="flex flex-col gap-3 rounded-2xl border-2 border-success bg-linear-to-br from-success-soft to-surface p-4 shadow-card @xl:p-5">
          <div>
            <p className="text-xs font-bold tracking-wide text-success-foreground uppercase">{mine?.status === "hired" ? "You won this project" : "The client picked you — call them"}</p>
            <p className="mt-1 text-lg font-bold wrap-break-word">{post.contactName}</p>
            <p className="text-sm font-medium tabular-nums">{post.contactPhone}</p>
            {post.address && <p className="mt-1 text-sm wrap-break-word text-muted">Address: {post.address}</p>}
          </div>
          <div className="grid grid-cols-1 gap-2 @md:grid-cols-3">
            <a href={`tel:${post.contactPhone}`} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">
              <Phone className="h-4 w-4" aria-hidden="true" />
              Call
            </a>
            {/* গ্রাহক বাংলায় পড়েন — বার্তা বাংলায় */}
            <a href={whatsappLink(post.contactPhone, `আসসালামু আলাইকুম, Grihox এ আপনার প্রকল্প দেখেছি — ${post.needName}, ${post.areaName}`)} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-success/30 bg-surface px-4 text-sm font-semibold text-success-foreground hover:bg-success-soft">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp
            </a>
            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`} target="_blank" rel="noreferrer" data-build-map className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-success/30 bg-surface px-4 text-sm font-semibold text-success-foreground hover:bg-success-soft">
              <MapPinned className="h-4 w-4" aria-hidden="true" />
              Open in Maps
            </a>
          </div>
        </section>
      )}

      {isPane && actionBox}

      <div className={cn("grid grid-cols-1 items-start gap-4", !isPane && "@4xl:grid-cols-[minmax(0,1fr)_320px]")}>
        <div className="flex flex-col gap-4">
          <div data-lead-facts className="grid grid-cols-1 gap-2.5 @md:grid-cols-2 @2xl:grid-cols-3">
            {post.landKatha ? <Fact icon={LandPlot} label="Land" value={`${post.landKatha} katha`} /> : null}
            {post.floors ? <Fact icon={Layers} label="Floors" value={post.floors === 1 ? "1 floor" : `${post.floors} floors`} /> : null}
            <Fact icon={CalendarClock} label="Wants to start" value={labelOfEn(START_WHEN, post.startWhen) || "—"} />
            <Fact icon={Wallet} label="Budget" value={labelOfEn(BUDGETS, post.budget) || "Not shared"} />
            <Fact icon={CalendarPlus} label="Posted" value={dateOf(post.createdAt)} />
            {post.closesAt && <Fact icon={CalendarClock} label="Closes" value={dateOf(post.closesAt)} />}
          </div>
          <Section title="About the project">
            <p className="text-sm leading-relaxed whitespace-pre-wrap wrap-break-word">{post.description}</p>
          </Section>
          {post.photos.length > 0 && (
            <Section title={`Photos (${post.photos.length})`}>
              <PhotoGallery photos={post.photos} alt={needNameEn(post.need)} />
            </Section>
          )}
        </div>

        <aside className="flex flex-col gap-3 @4xl:sticky @4xl:top-20">
          {!isPane && actionBox}
          {post.contactPhone && !mine?.fakeReportedAt && (
            <button type="button" onClick={() => setConfirm("fake")} data-build-fake className="inline-flex w-fit items-center gap-1.5 self-center text-xs font-semibold text-muted hover:text-danger">
              <Flag className="h-3.5 w-3.5" aria-hidden="true" />
              Looks like a fake post?
            </button>
          )}
          {mine?.fakeReportedAt && <p className="text-center text-xs text-muted">You reported this post as fake.</p>}
        </aside>
      </div>

      {/* ফোনে — নিচে আটকানো বোতাম */}
      {canSend && !isPane && (
        <div className="fixed inset-x-0 bottom-16 z-30 border-t border-border bg-surface/95 px-4 py-2.5 backdrop-blur md:hidden">
          <button type="button" onClick={() => setDrawer("respond")} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-input">
            <Hand className="h-4 w-4" aria-hidden="true" />
            I&apos;m interested
          </button>
        </div>
      )}

      {drawer && <RespondDrawer lead={lead} current={drawer === "edit" ? mine : null} now={now} onClose={() => setDrawer(null)} />}
      {confirm && (
        <ConfirmDialog
          title={confirm === "withdraw" ? "Withdraw your response?" : "Fake post?"}
          message={confirm === "withdraw" ? "The client will no longer see you in their list. You can respond again while the post is open." : "Did the client post a fake project or ask for something else? If several people report it, their new posts are blocked."}
          confirmLabel={confirm === "withdraw" ? "Yes, withdraw" : "Yes, report"}
          isLoading={isWithdrawing || isReporting}
          onConfirm={handleConfirm}
          onClose={() => setConfirm(null)}
        />
      )}
    </div>
  );
};

export default LeadDetail;
