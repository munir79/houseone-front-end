"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { CheckCircle2, Link2Off, Phone, Truck } from "lucide-react";
import { toast } from "sonner";
import RequestSummary from "@/components/vehicle/RequestSummary";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Logo from "@/components/ui/Logo";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { typeName } from "@/lib/vehicleOptions";
import { useDriverJobDoneMutation, useGetDriverJobsQuery } from "@/redux/features/vehicle/vehicleApi";

const JobCard = ({ job, vehicleType, onDone }) => (
  <Card data-driver-job={job.code} className={cn("flex flex-col gap-3", job.isDone && "opacity-70")}>
    <RequestSummary request={{ ...job, vehicleType }} showAddress />
    {job.isDone ? (
      <p className="flex items-center gap-1.5 text-sm font-semibold text-success">
        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
        কাজ শেষ
      </p>
    ) : (
      <div className="flex flex-col gap-2 sm:flex-row">
        <a href={`tel:${job.contactPhone}`} className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 text-base font-semibold shadow-card hover:bg-background">
          <Phone className="h-5 w-5" aria-hidden="true" />
          গ্রাহককে ফোন
        </a>
        {job.canFinish && (
          <Button size="lg" className="flex-1" onClick={() => onDone(job.code)} data-driver-done={job.code}>
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            কাজ শেষ
          </Button>
        )}
      </div>
    )}
  </Card>
);

// চালকের পাতা — login ছাড়া; শুধু নিজের গাড়ির কাজ, গ্রাহককে ফোন, কাজ শেষ
const DriverPage = () => {
  const { token } = useParams();
  const { data, error, isLoading } = useGetDriverJobsQuery(token, { pollingInterval: 300000, refetchOnFocus: true });
  const [finish, { isLoading: isFinishing }] = useDriverJobDoneMutation();
  const [confirming, setConfirming] = useState(null);
  const info = data?.data;
  const upcoming = info?.jobs.filter(({ isDone }) => !isDone) ?? [];
  const done = info?.jobs.filter(({ isDone }) => isDone) ?? [];

  const handleDone = async () => {
    try {
      await finish({ token, code: confirming }).unwrap();
      toast.success("কাজ শেষ জানানো হয়েছে");
      setConfirming(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "হয়নি।"));
    }
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col gap-4 bg-background px-4 py-5">
      <div className="flex justify-center">
        <Logo />
      </div>

      {isLoading ? (
        <Skeleton className="h-72 w-full rounded-2xl" />
      ) : error || !info ? (
        <Card data-driver-closed className="flex flex-col items-center gap-2 py-10 text-center">
          <Link2Off className="h-10 w-10 text-muted" strokeWidth={1.5} aria-hidden="true" />
          <h1 className="text-lg font-semibold">link টা আর চালু নেই</h1>
          <p className="text-sm text-muted">কোম্পানির কাছে নতুন link চান।</p>
        </Card>
      ) : (
        <>
          <Card className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <Truck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h1 className="text-lg font-bold wrap-break-word">{info.driverName ? `${info.driverName} — আমার কাজ` : "আমার কাজ"}</h1>
              <p className="text-sm text-muted wrap-break-word">
                {info.companyName} · {typeName(info.vehicleType)}
              </p>
            </div>
          </Card>

          {upcoming.length === 0 ? (
            <Card className="py-8 text-center text-sm text-muted">এখন কোনো কাজ বসানো নেই। নতুন কাজ বসালে এখানে দেখাবে।</Card>
          ) : (
            <section aria-label="সামনের কাজ" className="flex flex-col gap-3">
              {upcoming.map((job) => (
                <JobCard key={job.code} job={job} vehicleType={info.vehicleType} onDone={setConfirming} />
              ))}
            </section>
          )}

          {done.length > 0 && (
            <section aria-label="শেষ হওয়া কাজ" className="flex flex-col gap-3">
              <h2 className="text-sm font-semibold text-muted">শেষ হওয়া</h2>
              {done.map((job) => (
                <JobCard key={job.code} job={job} vehicleType={info.vehicleType} onDone={setConfirming} />
              ))}
            </section>
          )}

          <p className="text-center text-xs text-muted">এই link কাউকে দেবেন না। গ্রাহকের নম্বর শুধু এই কাজের জন্য।</p>
        </>
      )}

      {confirming && (
        <ConfirmDialog title="কাজ শেষ?" message="মাল নামানো আর টাকা নেওয়া হয়ে গেলে তবেই চাপুন।" confirmLabel="হ্যাঁ, শেষ" isLoading={isFinishing} onConfirm={handleDone} onClose={() => setConfirming(null)} />
      )}
    </main>
  );
};

export default DriverPage;
