"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Flag, Hand, Images, MessageCircle, Phone, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Choice } from "@/components/booking/BookingForm";
import JobSummary from "@/components/job/JobSummary";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Skeleton from "@/components/ui/Skeleton";
import Textarea from "@/components/ui/Textarea";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/formatMoney";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { COME_WHEN, comeText } from "@/lib/jobOptions";
import { whatsappLink } from "@/lib/mistriOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useGetJobForMistriQuery, useReportFakeJobMutation, useRespondToJobMutation, useWithdrawJobResponseMutation } from "@/redux/features/job/jobApi";
import { useGetMistriPlanQuery, useGetMyMistriProfileQuery } from "@/redux/features/mistri/mistriApi";

const MAX_PHOTOS = 3;
const thumb = (url) => url.replace("/upload/", "/upload/c_fill,w_240,h_240,q_auto,f_auto/");

// "আমি পারব" — কবে আসতে পারবেন, ছোট একটা লাইন, নিজের কাজের ছবি (৩টা পর্যন্ত); ভিজিট চার্জ প্রোফাইল থেকে; দাম নয়
const RespondForm = ({ code, workType, current, onDone }) => {
  const { data: mine } = useGetMyMistriProfileQuery();
  const profile = mine?.data;
  const [comeWhen, setComeWhen] = useState(current?.comeWhen ?? "today");
  const [note, setNote] = useState(current?.note ?? "");
  const [photos, setPhotos] = useState(current?.photos ?? []);
  const [respond, { isLoading }] = useRespondToJobMutation();
  // Free এ মাসে ৩টা "আমি পারব" — আগের সাড়া বদলানো গোনা হয় না
  const { data: planData, refetch: refetchPlan } = useGetMistriPlanQuery();
  const responses = planData?.data?.responses;
  const left = responses?.limit === null || responses?.limit === undefined ? null : Math.max(0, responses.limit - responses.used);
  // এই পোস্টের কাজের ছবি আগে
  const isSame = (photo) => Boolean(workType) && Boolean(photo.workType) && String(photo.workType) === String(workType);
  const ownPhotos = [...(profile?.photos ?? [])].sort((a, b) => Number(isSame(b)) - Number(isSame(a)));
  const visitCharge = profile?.visitCharge ?? null;

  const togglePhoto = (publicId) => {
    if (photos.includes(publicId)) setPhotos(photos.filter((id) => id !== publicId));
    else if (photos.length < MAX_PHOTOS) setPhotos([...photos, publicId]);
    else toast.error(`সর্বোচ্চ ${toBanglaNumber(MAX_PHOTOS)}টা ছবি`);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      await respond({ code, comeWhen, note, photos }).unwrap();
      toast.success(current ? "বদলানো হয়েছে" : "সাড়া দেওয়া হয়েছে — গ্রাহক বাছলে নোটিশ পাবেন");
      if (!current) refetchPlan();
      onDone?.();
    } catch (err) {
      toast.error(getErrorMessage(err, "হয়নি।"));
    }
  };

  return (
    !current && left === 0 ? (
      <div data-respond-limit className="flex flex-col items-start gap-2 rounded-xl border border-warning/40 bg-warning-soft/60 p-4">
        <p className="text-sm font-bold">এই মাসের {toBanglaNumber(responses.limit)}টা &quot;আমি পারব&quot; শেষ</p>
        <p className="text-sm text-muted">Pro নিলে যত খুশি কাজে সাড়া দিতে পারবেন, নতুন কাজের খবরও সাথে সাথে পাবেন। আগামী মাসের ১ তারিখে আবার {toBanglaNumber(responses.limit)}টা পাবেন।</p>
        <Link href="/mistri/plan" className="text-sm font-semibold text-primary hover:underline">
          package দেখুন
        </Link>
      </div>
    ) : (
    <form data-job-respond onSubmit={handleSubmit} className="flex flex-col gap-4">
      {!current && left !== null && (
        <p data-responses-left className="rounded-lg bg-primary-soft px-3 py-2 text-xs font-semibold text-primary">
          Free package — এই মাসে আর {toBanglaNumber(left)}টা কাজে সাড়া দিতে পারবেন
        </p>
      )}
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">কবে আসতে পারবেন?</p>
        <Choice name="come" options={COME_WHEN} value={comeWhen} onChange={setComeWhen} columns="grid-cols-1 sm:grid-cols-3" />
      </div>
      <Textarea id="jobNote" label="গ্রাহককে ছোট করে বলুন (ঐচ্ছিক)" rows={2} maxLength={200} placeholder="যেমন: এই কাজ ১০ বছর করি, যন্ত্রপাতি সাথে থাকে" value={note} onChange={(e) => setNote(e.target.value)} />

      {/* নিজের কাজের ছবি — গ্রাহক সাড়ার সাথে দেখবেন */}
      <div data-respond-photos className="flex flex-col gap-2">
        <p className="flex items-center justify-between gap-2 text-sm font-medium">
          <span className="flex items-center gap-1.5">
            <Images className="h-4 w-4 text-primary" aria-hidden="true" />
            আমার কাজের ছবি দেখান (ঐচ্ছিক)
          </span>
          <span className="text-xs text-muted tabular-nums">
            {toBanglaNumber(photos.length)}/{toBanglaNumber(MAX_PHOTOS)}
          </span>
        </p>
        {ownPhotos.length ? (
          <div className="grid grid-cols-4 gap-2 @lg:grid-cols-6">
            {ownPhotos.map((photo) => {
              const isPicked = photos.includes(photo.publicId);
              return (
                <button key={photo.publicId} type="button" aria-pressed={isPicked} data-respond-photo={photo.publicId} onClick={() => togglePhoto(photo.publicId)} className={cn("relative aspect-square overflow-hidden rounded-lg border-2 transition-colors", isPicked ? "border-primary" : "border-transparent opacity-80 hover:opacity-100")}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={thumb(photo.url)} alt="" loading="lazy" className="h-full w-full object-cover" />
                  {isSame(photo) && <span data-photo-same className="absolute inset-x-0 bottom-0 bg-primary/90 py-0.5 text-center text-[10px] font-bold text-primary-foreground">একই কাজ</span>}
                  {isPicked && (
                    <span className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-card">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <Link href="/mistri/photos" className="rounded-lg border border-dashed border-border bg-background/60 px-3 py-2.5 text-sm text-muted hover:text-primary">
            এখনো কাজের ছবি নেই — ছবি দিলে এখানে বেছে গ্রাহককে দেখাতে পারবেন →
          </Link>
        )}
        <p className="text-xs text-muted">এই কাজের মতো কাজের ছবি বাছুন — গ্রাহক দেখে বেশি ভরসা পান।</p>
      </div>

      {/* গ্রাহক কী দেখবেন */}
      <div data-respond-preview className="flex flex-col gap-3 rounded-xl bg-linear-to-br from-sidebar to-sidebar-end p-4 text-sidebar-foreground @lg:flex-row @lg:items-center">
        <div className="min-w-0 flex-1 text-sm">
          <p className="text-xs text-sidebar-foreground/75">গ্রাহক দেখবেন</p>
          <p className="font-semibold">
            {comeText(comeWhen)}
            {photos.length ? ` · ${toBanglaNumber(photos.length)}টা কাজের ছবি` : ""}
          </p>
          <p data-respond-visit className="flex items-center gap-1 text-xs text-sidebar-foreground/75">
            <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
            {visitCharge !== null ? `ভিজিট চার্জ ${formatMoney(visitCharge)}` : (
              <Link href="/mistri/profile" className="underline hover:text-sidebar-foreground">
                ভিজিট চার্জ দেননি — প্রোফাইলে দিন
              </Link>
            )}
          </p>
        </div>
        <button type="submit" disabled={isLoading} className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg bg-sidebar-accent px-5 text-sm font-bold text-sidebar transition-opacity hover:opacity-90 disabled:opacity-60">
          <Hand className="h-4 w-4" aria-hidden="true" />
          {isLoading ? "পাঠানো হচ্ছে…" : current ? "বদলান" : "আমি পারব"}
        </button>
      </div>
      <p className="text-xs text-muted">ফোন নম্বর বা দাম লিখবেন না — গ্রাহক বাছলে দুজনেই নম্বর পাবেন, দাম ফোনে ঠিক করবেন।</p>
    </form>
    )
  );
};

// একটা কাজ — বিস্তারিত, "আমি পারব", তুলে নেওয়া; গ্রাহক বাছলে নাম, নম্বর, ঠিকানা আর "ভুয়া পোস্ট" জানানো
// isPane — "কাছের কাজ" পাতার ডান পাশে (ফেরার link লাগে না)
const MistriJobDetail = ({ code, isPane = false }) => {
  const { data, isLoading, error } = useGetJobForMistriQuery(code, { pollingInterval: 120000 });
  const [withdraw, { isLoading: isWithdrawing }] = useWithdrawJobResponseMutation();
  const [reportFake, { isLoading: isReporting }] = useReportFakeJobMutation();
  const [isEditing, setIsEditing] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const job = data?.data;

  if (isLoading) return <Skeleton className="h-96 w-full" />;
  if (error || !job) return <p className="text-sm text-danger">{getErrorMessage(error, "কাজ পাওয়া যায়নি।")}</p>;

  const mine = job.myResponse;
  const isOpen = job.status === "open";
  const canRespond = isOpen && !job.isFull && (!mine || mine.status === "withdrawn");
  const isWaiting = mine?.status === "active" && !mine.contactedAt;

  const handleConfirm = async () => {
    try {
      if (confirm === "withdraw") await withdraw(code).unwrap();
      else await reportFake(code).unwrap();
      toast.success(confirm === "withdraw" ? "সাড়া তুলে নেওয়া হয়েছে" : "জানানো হয়েছে — ধন্যবাদ");
      setConfirm(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "হয়নি।"));
    }
  };

  return (
    <div data-job-pane={isPane ? code : undefined} className="@container flex flex-col gap-4">
      {!isPane && (
        <Link href="/mistri/jobs" className="flex w-fit items-center gap-1 text-sm font-semibold text-primary hover:underline">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          কাছের কাজ
        </Link>
      )}

      <Card data-job-view className="flex flex-col gap-3">
        {job.isDirect && (
          <p data-job-direct className="rounded-lg bg-primary-soft px-3 py-2 text-sm font-semibold text-primary">
            শুধু আপনাকে পাঠানো — গ্রাহক আপনার প্রোফাইল দেখে সরাসরি কাজটা দিয়েছেন। ৬ ঘণ্টার মধ্যে সাড়া দিন।
          </p>
        )}
        <JobSummary job={job} />
        {job.photos.length > 0 && (
          <div className="flex gap-2 overflow-x-auto">
            {job.photos.map((photo) => (
              <a key={photo.publicId} href={photo.url} target="_blank" rel="noreferrer" className="shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumb(photo.url)} alt="গ্রাহকের দেওয়া ছবি" loading="lazy" className="h-24 w-24 rounded-xl object-cover" />
              </a>
            ))}
          </div>
        )}
      </Card>

      {job.contactPhone && (
        <Card data-job-customer className="flex flex-col gap-3 border-2 border-success">
          <div>
            <h2 className="text-base font-bold">{mine?.status === "hired" ? "আপনি কাজটা পেয়েছেন" : "গ্রাহক আপনাকে বেছেছেন — ফোন করুন"}</h2>
            <p className="text-sm wrap-break-word">
              {job.contactName} · {job.contactPhone}
            </p>
            {job.address && <p className="text-sm wrap-break-word text-muted">ঠিকানা: {job.address}</p>}
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <a href={`tel:${job.contactPhone}`} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">
              <Phone className="h-4 w-4" aria-hidden="true" />
              ফোন করুন
            </a>
            <a href={whatsappLink(job.contactPhone, `আসসালামু আলাইকুম, Grihox এ আপনার পোস্ট দেখেছি — ${job.workTypeName}, ${job.areaName}`)} target="_blank" rel="noreferrer" className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 text-sm font-semibold hover:bg-background">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp
            </a>
          </div>
          {!mine.fakeReportedAt ? (
            <Button size="sm" variant="ghost" className="w-fit text-danger!" onClick={() => setConfirm("fake")} data-job-fake>
              <Flag className="h-4 w-4" aria-hidden="true" />
              ভুয়া পোস্ট মনে হচ্ছে
            </Button>
          ) : (
            <p className="text-xs text-muted">আপনি ভুয়া পোস্ট জানিয়েছেন।</p>
          )}
        </Card>
      )}

      {isWaiting && !isEditing && (
        <Card data-job-mine className="flex flex-col gap-2">
          <p className="text-sm font-semibold">আপনি সাড়া দিয়েছেন — গ্রাহক বাছলে নোটিশ পাবেন</p>
          <p className="text-sm text-muted">
            {comeText(mine.comeWhen)}
            {mine.photos?.length ? ` · ${toBanglaNumber(mine.photos.length)}টা কাজের ছবি` : ""}
            {mine.note ? ` · “${mine.note}”` : ""}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => setIsEditing(true)}>
              বদলান
            </Button>
            <Button size="sm" variant="ghost" className="text-danger!" onClick={() => setConfirm("withdraw")} data-job-withdraw>
              সাড়া তুলে নিন
            </Button>
          </div>
        </Card>
      )}

      {(canRespond || (isWaiting && isEditing)) && (
        <Card className="flex flex-col gap-3">
          <h2 className="text-base font-bold">{isEditing ? "সাড়া বদলান" : "কাজটা করতে পারবেন?"}</h2>
          <RespondForm code={code} workType={job.workType} current={isEditing ? mine : null} onDone={() => setIsEditing(false)} />
        </Card>
      )}

      {!isOpen && !mine && <p className="rounded-xl bg-background px-4 py-3 text-sm text-muted">এই কাজ আর খোলা নেই।</p>}
      {isOpen && job.isFull && !mine && <p className="rounded-xl bg-background px-4 py-3 text-sm text-muted">এই কাজে যথেষ্ট মিস্ত্রি সাড়া দিয়েছেন।</p>}

      {confirm && (
        <ConfirmDialog
          title={confirm === "withdraw" ? "সাড়া তুলে নেবেন?" : "ভুয়া পোস্ট?"}
          message={confirm === "withdraw" ? "গ্রাহক আর আপনাকে তালিকায় দেখবেন না। পোস্ট খোলা থাকলে পরে আবার সাড়া দিতে পারবেন।" : "গ্রাহক মিথ্যা কাজ দিয়েছেন বা ফোনে অন্য কিছু চেয়েছেন? কয়েকজন মিস্ত্রি জানালে তাঁর নতুন পোস্ট বন্ধ হবে।"}
          confirmLabel={confirm === "withdraw" ? "হ্যাঁ, তুলে নিন" : "হ্যাঁ, জানান"}
          isLoading={isWithdrawing || isReporting}
          onConfirm={handleConfirm}
          onClose={() => setConfirm(null)}
        />
      )}
    </div>
  );
};

export default MistriJobDetail;
