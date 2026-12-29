"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AlertTriangle, ArrowLeft, BadgeCheck, CalendarClock, Check, ExternalLink, Eye, FileText, Hash, Lock, Mail, MapPin, Phone, ShieldOff, UserRound, Wrench, X } from "lucide-react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import Skeleton from "@/components/ui/Skeleton";
import Textarea from "@/components/ui/Textarea";
import { cn } from "@/lib/cn";
import { engineerPath } from "@/lib/engineerOptions";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { mistriPath } from "@/lib/mistriOptions";
import { VERIFY_STATUS, dateText, isPast } from "@/lib/staffVerify";
import { vehiclePath } from "@/lib/vehicleOptions";
import { useDecideVerificationMutation, useGetStaffMeQuery, useGetStaffVerificationQuery, useOpenVerificationFilesMutation, useShowVerificationNumberMutation } from "@/redux/api/staffApi";

const PROFILE_PATH = { mistri: mistriPath, vehicle: vehiclePath, engineer: engineerPath };
const IMAGE_FORMATS = ["jpg", "jpeg", "png", "webp"];

const Fact = ({ icon: Icon, label, children }) => (
  <li className="flex items-start gap-2.5 text-sm">
    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
    <span className="min-w-0">
      <span className="block text-xs text-muted">{label}</span>
      <span className="block font-medium break-words">{children}</span>
    </span>
  </li>
);

const Panel = ({ title, children, action }) => (
  <section className="flex min-w-0 flex-col gap-4 rounded-2xl bg-surface p-5 shadow-card ring-1 ring-border">
    <div className="flex items-center justify-between gap-3">
      <h2 className="text-base font-bold">{title}</h2>
      {action}
    </div>
    {children}
  </section>
);

// একটা কাগজ — বাঁয়ে ফাইল ও নম্বর, ডানে প্রোফাইল; নিচে approve / ফেরত / যাচাই বাতিল
export default function StaffVerificationDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { data, isLoading, error } = useGetStaffVerificationQuery(id);
  const isSuper = useGetStaffMeQuery().data?.data?.staffRole === "super";
  const [openFiles, { isLoading: isOpening }] = useOpenVerificationFilesMutation();
  const [showNumber, { isLoading: isShowing }] = useShowVerificationNumberMutation();
  const [decide, { isLoading: isDeciding }] = useDecideVerificationMutation();
  const [files, setFiles] = useState(null);
  const [linkEnded, setLinkEnded] = useState(false);
  const [number, setNumber] = useState(null);
  const [ask, setAsk] = useState(null);
  const [reasonKey, setReasonKey] = useState("");
  const [note, setNote] = useState("");
  const row = data?.data;

  // ৫ মিনিট পরে link বন্ধ — আবার খুলতে বলা
  useEffect(() => {
    if (!files) return undefined;
    const timer = setTimeout(() => setLinkEnded(true), files.minutes * 60000);
    return () => clearTimeout(timer);
  }, [files]);

  const loadFiles = async () => {
    try {
      const result = await openFiles(id).unwrap();
      setFiles({ list: result.data.files, minutes: result.data.expiresInMinutes });
      setLinkEnded(false);
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't open the files"));
    }
  };
  const loadNumber = async () => {
    try {
      setNumber((await showNumber(id).unwrap()).data.number ?? "");
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't show the number"));
    }
  };
  const run = async (action, body, done) => {
    try {
      await decide({ id, action, ...body }).unwrap();
      toast.success(done);
      setAsk(null);
      router.push("/system-access/verification");
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't do that. Please try again."));
    }
  };
  const openAsk = (action) => {
    setReasonKey("");
    setNote("");
    setAsk(action);
  };

  if (isLoading) return <Skeleton className="h-96 w-full rounded-2xl" />;
  if (error || !row) return <p className="rounded-2xl bg-surface p-6 text-sm text-danger shadow-card">{getErrorMessage(error, "Document not found")}</p>;
  const expired = isPast(row.expiresAt);
  const profile = row.profile;
  const noteNeeded = ask === "revoke" || reasonKey === "other";
  const canSend = ask === "reject" ? Boolean(reasonKey) && (!noteNeeded || note.trim().length >= 3) : note.trim().length >= 3;

  return (
    <div data-staff-verify={row.id} className="flex flex-col gap-5">
      <Link href="/system-access/verification" className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        All documents
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-primary-soft px-2 py-0.5 font-semibold text-primary">{row.portalLabel}</span>
            <span data-verify-status className={cn("rounded-full px-2 py-0.5 font-semibold", VERIFY_STATUS[row.status]?.tone)}>
              {VERIFY_STATUS[row.status]?.label}
            </span>
            <span className="text-muted">Sent {dateText(row.submittedAt)}</span>
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">{row.docName}</h1>
          <p className="text-sm text-muted">{profile?.name ?? row.user?.name}</p>
        </div>
        {row.status === "pending" && (
          <div className="flex w-full gap-2 sm:w-auto">
            <Button variant="danger" className="flex-1 sm:flex-none" data-verify-action="reject" onClick={() => openAsk("reject")}>
              <X className="h-4 w-4" aria-hidden="true" />
              Send back
            </Button>
            <Button className="flex-1 sm:flex-none" data-verify-action="approve" disabled={expired} isLoading={isDeciding && ask === null} onClick={() => run("approve", {}, "Verified — they get a notification and an email")}>
              <Check className="h-4 w-4" aria-hidden="true" />
              Approve
            </Button>
          </div>
        )}
        {row.status === "verified" && isSuper && (
          <Button variant="danger" data-verify-action="revoke" onClick={() => openAsk("revoke")}>
            <ShieldOff className="h-4 w-4" aria-hidden="true" />
            Undo verification
          </Button>
        )}
      </div>

      {expired && row.status === "pending" && (
        <p data-verify-expired className="flex items-start gap-2 rounded-xl bg-danger-soft px-4 py-3 text-sm font-medium text-danger-foreground">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          This document expired on {dateText(row.expiresAt)}. Send it back and ask for the renewed one.
        </p>
      )}
      {row.status === "rejected" && row.reason && <p className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger-foreground">Sent back: {row.reason}</p>}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-4">
          <Panel
            title="Files"
            action={
              row.fileCount > 0 && (
                <Button size="sm" variant="secondary" data-verify-open onClick={loadFiles} isLoading={isOpening}>
                  <Eye className="h-4 w-4" aria-hidden="true" />
                  {files ? "Open again" : `Open ${row.fileCount} ${row.fileCount === 1 ? "file" : "files"}`}
                </Button>
              )
            }
          >
            {row.fileCount === 0 ? (
              <p className="rounded-xl bg-canvas px-4 py-6 text-center text-sm text-muted">{row.status === "verified" ? "Files are deleted after an NID is verified — only the last 4 digits stay." : "No files kept."}</p>
            ) : !files ? (
              <p className="flex items-center gap-2 rounded-xl bg-canvas px-4 py-6 text-sm text-muted">
                <Lock className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                Private files. Opening them is written to the team log. Links work for 5 minutes.
              </p>
            ) : (
              <>
                {linkEnded && <p className="rounded-xl bg-warning-soft px-4 py-2 text-xs font-medium text-warning-foreground">These links have ended — press “Open again”.</p>}
                <ul data-verify-files className="grid gap-3 sm:grid-cols-2">
                  {files.list.map((file, index) => {
                    const format = row.files[index]?.format ?? "";
                    return (
                      <li key={file.url} className="overflow-hidden rounded-xl bg-canvas ring-1 ring-border">
                        {IMAGE_FORMATS.includes(format) ? (
                          <a href={file.url} target="_blank" rel="noreferrer" className="block">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={file.url} alt={file.name || `File ${index + 1}`} className="max-h-96 w-full bg-surface object-contain" />
                          </a>
                        ) : (
                          <a href={file.url} target="_blank" rel="noreferrer" className="flex min-h-32 flex-col items-center justify-center gap-2 p-4 text-sm font-semibold text-primary hover:underline">
                            <FileText className="h-8 w-8" aria-hidden="true" />
                            Open PDF
                          </a>
                        )}
                        <p className="flex items-center justify-between gap-2 border-t border-border px-3 py-2 text-xs text-muted">
                          <span className="truncate">{file.name || `File ${index + 1}`}</span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        </p>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </Panel>

          <Panel title="Details">
            <ul className="grid gap-3 sm:grid-cols-2">
              <Fact icon={Hash} label="Number">
                {number !== null ? (
                  <span data-verify-number className="font-mono">
                    {number || "Not kept"}
                  </span>
                ) : (
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-mono">{row.last4 ? `••••${row.last4}` : "—"}</span>
                    {row.status !== "verified" || row.doc !== "nid" ? (
                      <button type="button" data-verify-show-number onClick={loadNumber} disabled={isShowing} className="rounded-lg bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary hover:bg-border disabled:opacity-60">
                        Show number
                      </button>
                    ) : null}
                  </span>
                )}
              </Fact>
              {row.expiresAt && (
                <Fact icon={CalendarClock} label="Expires">
                  <span className={cn(expired && "text-danger")}>{dateText(row.expiresAt)}</span>
                </Fact>
              )}
              <Fact icon={BadgeCheck} label="Checked">
                {row.reviewedAt ? dateText(row.reviewedAt) : "Not yet"}
              </Fact>
            </ul>
          </Panel>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <Panel
            title="Profile"
            action={
              profile && (
                <a href={PROFILE_PATH[row.portal]?.(profile) ?? "#"} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                  Public page
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )
            }
          >
            {!profile ? (
              <p className="text-sm text-muted">No profile yet.</p>
            ) : (
              <>
                <div className="flex items-center gap-3">
                  {profile.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={profile.photo} alt="" className="h-14 w-14 rounded-xl object-cover" />
                  ) : (
                    <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary-soft text-primary">
                      <UserRound className="h-6 w-6" aria-hidden="true" />
                    </span>
                  )}
                  <div className="min-w-0">
                    <p data-verify-profile-name className="truncate font-bold">
                      {profile.name}
                    </p>
                    <p className="text-xs text-muted">
                      {profile.kind === "company" ? "Company" : "Individual"}
                      {profile.isVerified && " · ✓ Verified"}
                      {profile.isHidden && " · Hidden"}
                    </p>
                  </div>
                </div>
                <ul className="flex flex-col gap-3">
                  {profile.contactName && (
                    <Fact icon={UserRound} label="Contact person">
                      {profile.contactName}
                    </Fact>
                  )}
                  <Fact icon={Phone} label="Phone">
                    {profile.phone}
                  </Fact>
                  {profile.place && (
                    <Fact icon={MapPin} label="Area">
                      {profile.place}
                    </Fact>
                  )}
                  {profile.work.length > 0 && (
                    <Fact icon={Wrench} label="Work">
                      {profile.work.join(", ")}
                    </Fact>
                  )}
                </ul>
              </>
            )}
          </Panel>

          <Panel title="Account">
            <ul className="flex flex-col gap-3">
              <Fact icon={UserRound} label="Name">
                {row.user?.name ?? "Deleted user"}
              </Fact>
              <Fact icon={Mail} label="Email">
                {row.user?.email ?? "—"}
              </Fact>
              {row.user?.joinedAt && (
                <Fact icon={CalendarClock} label="Joined">
                  {dateText(row.user.joinedAt)}
                </Fact>
              )}
            </ul>
          </Panel>

          {row.others.length > 0 && (
            <Panel title="Other documents">
              <ul className="flex flex-col gap-2">
                {row.others.map((other) => (
                  <li key={other.id}>
                    <Link href={`/system-access/verification/${other.id}`} className="flex items-center justify-between gap-2 rounded-xl bg-canvas px-3 py-2.5 text-sm hover:bg-primary-soft">
                      <span className="truncate font-medium">{other.docName}</span>
                      <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold", VERIFY_STATUS[other.status]?.tone)}>{VERIFY_STATUS[other.status]?.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>
      </div>

      {ask && (
        <Modal title={ask === "reject" ? "Send back" : "Undo verification"} onClose={() => setAsk(null)}>
          <div className="flex flex-col gap-4">
            <p className="text-sm text-muted">{ask === "reject" ? `The person sees the reason in ${row.lang === "bn" ? "Bangla" : "English"} and can send it again.` : "The ✓ badge goes away if this was needed. The person sees your reason."}</p>
            {ask === "reject" && (
              <div role="radiogroup" className="grid gap-2 sm:grid-cols-2">
                {row.rejectReasons.map(({ key, label }) => (
                  <button key={key} type="button" role="radio" aria-checked={reasonKey === key} data-reject-reason={key} onClick={() => setReasonKey(key)} className={cn("min-h-11 rounded-xl px-3 text-left text-sm font-semibold ring-1 transition-colors", reasonKey === key ? "bg-primary text-primary-foreground ring-primary" : "bg-canvas text-foreground ring-border hover:bg-primary-soft")}>
                    {label}
                  </button>
                ))}
              </div>
            )}
            <Textarea id="verifyNote" label={noteNeeded ? "Reason" : "Note (optional)"} rows={3} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} />
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button variant="secondary" onClick={() => setAsk(null)}>
                Cancel
              </Button>
              <Button variant="danger" data-verify-confirm disabled={!canSend} isLoading={isDeciding} onClick={() => (ask === "reject" ? run("reject", { reasonKey, note }, "Sent back — they get a notification and an email") : run("revoke", { note }, "Verification undone"))}>
                Confirm
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
