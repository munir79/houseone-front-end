"use client";

import { use, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Flag, Hand, MessageCircle, Phone } from "lucide-react";
import { toast } from "sonner";
import { Choice } from "@/components/booking/BookingForm";
import JobSummary from "@/components/job/JobSummary";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Skeleton from "@/components/ui/Skeleton";
import Textarea from "@/components/ui/Textarea";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { COME_WHEN, comeText } from "@/lib/jobOptions";
import { whatsappLink } from "@/lib/mistriOptions";
import { useGetJobForMistriQuery, useReportFakeJobMutation, useRespondToJobMutation, useWithdrawJobResponseMutation } from "@/redux/features/job/jobApi";

// "আমি পারব" — কবে আসতে পারবেন আর ছোট একটা লাইন; দাম নয়
const RespondForm = ({ code, current, onDone }) => {
  const [comeWhen, setComeWhen] = useState(current?.comeWhen ?? "today");
  const [note, setNote] = useState(current?.note ?? "");
  const [respond, { isLoading }] = useRespondToJobMutation();

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      await respond({ code, comeWhen, note }).unwrap();
      toast.success(current ? "বদলানো হয়েছে" : "সাড়া দেওয়া হয়েছে — গ্রাহক বাছলে নোটিশ পাবেন");
      onDone?.();
    } catch (err) {
      toast.error(getErrorMessage(err, "হয়নি।"));
    }
  };

  return (
    <form data-job-respond onSubmit={handleSubmit} className="flex flex-col gap-3">
      <p className="text-sm font-medium">কবে আসতে পারবেন?</p>
      <Choice name="come" options={COME_WHEN} value={comeWhen} onChange={setComeWhen} columns="grid-cols-1 sm:grid-cols-3" />
      <Textarea id="jobNote" label="গ্রাহককে ছোট করে বলুন (ঐচ্ছিক)" rows={2} maxLength={200} placeholder="যেমন: এই কাজ ১০ বছর করি, যন্ত্রপাতি সাথে থাকে" value={note} onChange={(e) => setNote(e.target.value)} />
      <p className="text-xs text-muted">ফোন নম্বর বা দাম লিখবেন না — গ্রাহক বাছলে দুজনেই নম্বর পাবেন, দাম ফোনে ঠিক করবেন।</p>
      <Button type="submit" size="lg" isLoading={isLoading} className="w-full sm:w-fit">
        <Hand className="h-4 w-4" aria-hidden="true" />
        {current ? "বদলান" : "আমি পারব"}
      </Button>
    </form>
  );
};

// একটা কাজ — বিস্তারিত, "আমি পারব", তুলে নেওয়া; গ্রাহক বাছলে নাম, নম্বর, ঠিকানা আর "ভুয়া পোস্ট" জানানো
const MistriJobPage = ({ params }) => {
  const { code } = use(params);
  const { data, isLoading, error } = useGetJobForMistriQuery(code, { pollingInterval: 120000 });
  const [withdraw, { isLoading: isWithdrawing }] = useWithdrawJobResponseMutation();
  const [reportFake, { isLoading: isReporting }] = useReportFakeJobMutation();
  const [isEditing, setIsEditing] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const job = data?.data;

  if (isLoading) return <Skeleton className="h-64 w-full" />;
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
    <>
      <Link href="/mistri/jobs" className="flex w-fit items-center gap-1 text-sm font-semibold text-primary hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        কাছের কাজ
      </Link>

      <Card data-job-view className="flex flex-col gap-3">
        <JobSummary job={job} />
        {job.photos.length > 0 && (
          <div className="flex gap-2 overflow-x-auto">
            {job.photos.map((photo) => (
              <a key={photo.publicId} href={photo.url} target="_blank" rel="noreferrer" className="shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.url} alt="" className="h-24 w-24 rounded-xl object-cover" />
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
          <RespondForm code={code} current={isEditing ? mine : null} onDone={() => setIsEditing(false)} />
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
    </>
  );
};

export default MistriJobPage;
