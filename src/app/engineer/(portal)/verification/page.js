"use client";

import { useState } from "react";
import { BadgeCheck, Clock3, LockKeyhole, Sparkles, Upload } from "lucide-react";
import { toast } from "sonner";
import DocumentForm from "@/components/verification/DocumentForm";
import { DocCard, RuleStep } from "@/components/verification/VerificationParts";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Drawer from "@/components/ui/Drawer";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { REVIEW_DAYS, VERIFY_DOCS } from "@/lib/verificationDocs";
import { useGetEngineerVerificationQuery, useSubmitEngineerDocumentMutation, useWithdrawEngineerDocumentMutation } from "@/redux/features/engineer/engineerApi";

const TEXT = VERIFY_DOCS.engineer;
const HOW = [
  { icon: Upload, title: "Upload", text: "A photo or PDF of your paper" },
  { icon: Clock3, title: "We check", text: `Takes ${REVIEW_DAYS} days` },
  { icon: BadgeCheck, title: "You get points", text: "Up to 5 points and the ✓ badge" },
];

// "2 / 3" — পেলে সবুজ
const Points = ({ got, max, dark = false }) => (
  <span data-points={`${got}/${max}`} className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums", got === max ? (dark ? "bg-sidebar-accent text-sidebar" : "bg-success-soft text-success-foreground") : dark ? "bg-sidebar-foreground/12 text-sidebar-foreground" : "bg-primary-soft text-primary")}>
    {got} / {max}
  </span>
);

// Verification Center — NID আর পেশার একটা কাগজ যাচাই হলে ✓ badge আর score এ +৫
const EngineerVerificationPage = () => {
  const { data, isLoading, error } = useGetEngineerVerificationQuery();
  const [submitDocument, { isLoading: isSaving }] = useSubmitEngineerDocumentMutation();
  const [withdrawDocument, { isLoading: isWithdrawing }] = useWithdrawEngineerDocumentMutation();
  const [editing, setEditing] = useState(null);
  const [withdrawing, setWithdrawing] = useState(null);
  const [now] = useState(() => Date.now());
  const center = data?.data;

  const submit = async (body) => {
    try {
      await submitDocument(body).unwrap();
      toast.success("Sent! We will tell you when it is checked.");
      return true;
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not submit. Please try again."));
      return false;
    }
  };

  const withdraw = async () => {
    try {
      await withdrawDocument(withdrawing.key).unwrap();
      toast.success("Taken back. Your files are deleted.");
      setWithdrawing(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not withdraw."));
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }
  if (error || !center) return <p className="text-sm text-danger">{getErrorMessage(error, "Could not load verification.")}</p>;

  const identity = center.docs.filter(({ group }) => group === "identity");
  // আপনার কাজের সাথে মেলে এমন কাগজ আগে
  const professional = center.docs.filter(({ group }) => group === "professional").sort((a, b) => Number(b.recommended) - Number(a.recommended));
  const nidDone = identity.every(({ status }) => status === "verified");
  const workDone = professional.some(({ status }) => status === "verified");
  const points = center.points;
  // isOptional — কাজের একটা কাগজ হয়ে গেলে বাকিগুলো ইচ্ছামতো
  const card = (doc, isOptional = false) => <DocCard key={doc.key} doc={doc} text={TEXT[doc.key]} now={now} isOptional={isOptional && doc.status === "none"} onUpload={setEditing} onWithdraw={setWithdrawing} />;

  return (
    <div data-verification className="@container flex flex-col gap-4">
      <section className="relative isolate overflow-hidden rounded-2xl bg-linear-to-br from-sidebar via-sidebar to-sidebar-end p-4 shadow-card @xl:p-5">
        <div className="absolute -top-16 -right-10 -z-10 h-48 w-48 rounded-full bg-sidebar-accent/15 blur-3xl" aria-hidden="true" />
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-sidebar-foreground @xl:text-2xl">Verification</h1>
            <p className="mt-0.5 text-sm text-sidebar-foreground/75">{center.isVerified ? "Done! Clients see the ✓ badge on your profile." : "Show clients you are real. Verify your NID and one work paper."}</p>
          </div>
          {/* ৫ এর মধ্যে কত — দাগ আর সংখ্যা */}
          <div data-verify-score className="flex shrink-0 flex-col items-end gap-1">
            <span className="text-2xl leading-none font-bold text-sidebar-foreground tabular-nums">
              {points.total}
              <span className="text-base text-sidebar-foreground/60"> / {points.max.total}</span>
            </span>
            <span className="flex gap-1" aria-hidden="true">
              {Array.from({ length: points.max.total }, (_, index) => (
                <span key={index} className={cn("h-1.5 w-4 rounded-full", index < points.total ? "bg-sidebar-accent" : "bg-sidebar-foreground/20")} />
              ))}
            </span>
            <span className="text-[11px] text-sidebar-foreground/60">points</span>
          </div>
        </div>
        <ol className="mt-4 grid grid-cols-1 gap-2 @lg:grid-cols-2">
          <RuleStep index={1} title="Your NID" done={nidDone} pending={identity.some(({ status }) => status === "pending")} detail="Must have" points={<Points got={points.identity} max={points.max.identity} dark />} />
          <RuleStep index={2} title="One work paper" done={workDone} pending={!workDone && professional.some(({ status }) => status === "pending")} detail="IEB, IAB, RAJUK or trade licence" points={<Points got={points.work} max={points.max.work} dark />} />
        </ol>
        <p className="mt-3 flex items-center gap-1.5 text-xs text-sidebar-foreground/70">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-sidebar-accent" aria-hidden="true" />
          {center.isVerified ? "You have all 5 points. Keep your papers up to date." : "Both done = 5 points + ✓ Verified badge. Free for everyone."}
        </p>
      </section>

      {/* কীভাবে — তিন ধাপ; ফোনে একটার নিচে একটা, এক লাইনে */}
      <ol className="grid grid-cols-1 gap-2 @2xl:grid-cols-3">
        {HOW.map(({ icon: Icon, title, text }, index) => (
          <li key={title} className="flex items-center gap-x-2 gap-y-1.5 rounded-xl border border-primary/12 bg-primary-soft/60 p-3 @2xl:flex-col @2xl:items-start">
            <span className="flex shrink-0 items-center gap-2 text-sm font-bold whitespace-nowrap text-primary">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-surface shadow-input">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>{index + 1}.</span> {title}
            </span>
            <span className="min-w-0 text-xs text-muted">
              <span className="@2xl:hidden">— </span>
              {text}
            </span>
          </li>
        ))}
      </ol>

      <section data-verify-step="1" className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3 px-1">
          <h2 className="text-base font-bold">Step 1 · Your NID</h2>
          <Points got={points.identity} max={points.max.identity} />
        </div>
        <ul className="flex flex-col gap-3">{identity.map((doc) => card(doc))}</ul>
      </section>

      <section data-verify-step="2" className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-3 px-1">
          <div className="min-w-0">
            <h2 className="text-base font-bold">Step 2 · One work document (any one)</h2>
            <p className="text-sm text-muted">{workDone ? "Done. More papers don't add points, but clients see them on your profile." : "You need only one. Pick the one you have."}</p>
          </div>
          <Points got={points.work} max={points.max.work} />
        </div>
        <ul className="grid grid-cols-1 gap-3 @3xl:grid-cols-2">{professional.map((doc) => card(doc, workDone))}</ul>
      </section>

      <p className="flex items-start gap-2 px-1 text-xs text-muted">
        <LockKeyhole className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Your papers are private. Only the Grihox team sees them. After your NID is checked, we delete it and keep only the last 4 digits.
      </p>

      {editing && (
        <Drawer title={TEXT[editing.key].name} subtitle={editing.status === "verified" ? "Its points pause until we check the new one" : editing.status === "none" ? "Send it for checking" : "Send it again for checking"} size="md" onClose={() => setEditing(null)}>
          <DocumentForm doc={editing} text={TEXT[editing.key]} onSubmit={submit} isSaving={isSaving} />
        </Drawer>
      )}
      {withdrawing && <ConfirmDialog title={`Take back ${TEXT[withdrawing.key].short}?`} message="We stop checking it and delete your files. You can send it again any time." confirmLabel="Take back" isLoading={isWithdrawing} onConfirm={withdraw} onClose={() => setWithdrawing(null)} />}
    </div>
  );
};

export default EngineerVerificationPage;
