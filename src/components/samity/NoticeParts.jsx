"use client";

import { useRef, useState } from "react";
import { Download, Eye, FileText, Paperclip, Pin, X } from "lucide-react";
import { toast } from "sonner";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import { cn } from "@/lib/cn";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { formatDate } from "@/lib/tenancyOptions";
import { MAX_FILE_BYTES, downloadUrl, uploadFile } from "@/lib/uploadFile";
import { useGetUploadSignatureMutation } from "@/redux/features/location/locationApi";
import { useCreateSamityNoticeMutation, useUpdateSamityNoticeMutation } from "@/redux/features/samity/samityApi";

const MAX_FILES = 3;
const ACCEPT = "application/pdf,image/jpeg,image/png,image/webp";
const KIND_OPTIONS = [
  { value: "Normal", label: "সাধারণ" },
  { value: "Urgent", label: "জরুরি" },
];

const sizeText = (bytes) => (bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);
const isPdf = (file) => file.format === "pdf";

// শেষ তারিখ পেরিয়েছে কি না — সেদিনের শেষ পর্যন্ত চলতি
export const isNoticeOver = (notice) => Boolean(notice.endsAt) && new Date(notice.endsAt).getTime() + 24 * 60 * 60 * 1000 < Date.now();

// নোটিশের ফাইল — ছবি ছোট করে, PDF কার্ড হয়ে; দেখা ও Download
export const NoticeFiles = ({ files }) => {
  if (!files?.length) return null;
  const images = files.filter((file) => !isPdf(file));
  const pdfs = files.filter(isPdf);
  return (
    <div className="flex flex-col gap-2">
      {images.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {images.map((file) => (
            <a key={file.publicId} href={file.url} target="_blank" rel="noreferrer" className="block h-24 w-24 overflow-hidden rounded-xl border border-border bg-background">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={file.url} alt={file.name} className="h-full w-full object-cover" />
            </a>
          ))}
        </div>
      )}
      {pdfs.map((file) => (
        <div key={file.publicId} data-notice-pdf={file.name} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-background px-3 py-2">
          <span className="flex min-w-0 items-center gap-2 text-sm">
            <FileText className="h-5 w-5 shrink-0 text-danger" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block wrap-break-word font-medium">{file.name}</span>
              <span className="block text-xs text-muted">{sizeText(file.size)}</span>
            </span>
          </span>
          <span className="flex gap-2">
            <a href={file.url} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2.5 text-sm font-semibold text-primary hover:bg-primary-soft">
              <Eye className="h-4 w-4" aria-hidden="true" />
              দেখুন
            </a>
            <a href={downloadUrl(file.url)} className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2.5 text-sm font-semibold text-primary hover:bg-primary-soft">
              <Download className="h-4 w-4" aria-hidden="true" />
              Download
            </a>
          </span>
        </div>
      ))}
    </div>
  );
};

// একটা নোটিশ — কমিটির পাতা আর সদস্যদের দেখার পাতা দুটোতেই; actions শুধু কমিটির পাতায়
export const NoticeCard = ({ notice, actions = null }) => (
  <article data-notice={notice.title} className={cn("flex flex-col gap-3 rounded-2xl border bg-surface p-4 shadow-card", notice.kind === "Urgent" ? "border-danger/40" : "border-border", notice.isHidden && "opacity-70")}>
    <div className="flex flex-wrap items-start justify-between gap-2">
      <h3 className="flex min-w-0 flex-wrap items-center gap-2 text-base font-bold">
        {notice.isPinned && <Pin className="h-4 w-4 shrink-0 text-primary" aria-label="Pinned" />}
        <span className="min-w-0 wrap-break-word">{notice.title}</span>
        {notice.kind === "Urgent" && <Badge variant="danger">জরুরি</Badge>}
        {notice.isHidden && <Badge variant="info">সরিয়ে রাখা</Badge>}
      </h3>
      {notice.endsAt && <span className="shrink-0 text-xs text-muted">শেষ তারিখ {formatDate(notice.endsAt)}</span>}
    </div>
    {notice.body && <p className="text-sm whitespace-pre-wrap wrap-break-word">{notice.body}</p>}
    <NoticeFiles files={notice.files} />
    <p className="text-xs text-muted">
      — {notice.createdByName}
      {notice.createdByRoles ? `, ${notice.createdByRoles}` : ""} · {formatDate(notice.createdAt)}
      {notice.editedAt && ` · বদলানো হয়েছে ${formatDate(notice.editedAt)}`}
    </p>
    {actions}
  </article>
);

// নোটিশ লেখা বা বদলানো — ফাইল সরাসরি Cloudinary তে
export const NoticeModal = ({ samity, notice = null, onClose }) => {
  const isNew = !notice;
  const [values, setValues] = useState({ title: notice?.title ?? "", body: notice?.body ?? "", kind: notice?.kind ?? "Normal", endsAt: notice?.endsAt ? notice.endsAt.slice(0, 10) : "" });
  const [files, setFiles] = useState(notice?.files ?? []);
  const [isUploading, setIsUploading] = useState(false);
  const inputRef = useRef(null);
  const [getSignature] = useGetUploadSignatureMutation();
  const [createNotice, { isLoading: isCreating }] = useCreateSamityNoticeMutation();
  const [updateNotice, { isLoading: isUpdating }] = useUpdateSamityNoticeMutation();
  const change = (field) => (e) => setValues((prev) => ({ ...prev, [field]: e.target.value }));

  const handlePick = async (e) => {
    const picked = [...e.target.files];
    e.target.value = "";
    if (picked.length + files.length > MAX_FILES) return toast.error(`সর্বোচ্চ ${MAX_FILES}টি ফাইল`);
    if (picked.some((file) => file.size > MAX_FILE_BYTES)) return toast.error("একটা ফাইল সর্বোচ্চ ১০ MB");
    setIsUploading(true);
    try {
      const { data: signature } = await getSignature("samity-notices").unwrap();
      const done = await Promise.all(picked.map((file) => uploadFile(file, signature)));
      setFiles((prev) => [...prev, ...done]);
    } catch (err) {
      toast.error(getErrorMessage(err, "ফাইল তোলা যায়নি। আবার চেষ্টা করুন।"));
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!values.title.trim()) return toast.error("শিরোনাম লিখুন");
    const body = { ...values, endsAt: values.endsAt || null, files };
    try {
      if (isNew) await createNotice({ id: samity._id, ...body }).unwrap();
      else await updateNotice({ id: samity._id, noticeId: notice._id, ...body }).unwrap();
      toast.success(isNew ? "নোটিশ দেওয়া হয়েছে" : "নোটিশ বদলেছে");
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err, "নোটিশ সেভ হয়নি।"));
    }
  };

  return (
    <Modal title={isNew ? "নতুন নোটিশ" : "নোটিশ বদলান"} onClose={onClose} size="lg">
      <form data-notice-form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Input id="noticeTitle" label="শিরোনাম" placeholder="যেমন: সাধারণ সভা ১৫ ডিসেম্বর" value={values.title} onChange={change("title")} />
        <Textarea id="noticeBody" label="লেখা" rows={5} value={values.body} onChange={change("body")} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select id="noticeKind" label="ধরন" options={KIND_OPTIONS} value={values.kind} onChange={change("kind")} />
          <Input id="noticeEnds" type="date" label="শেষ তারিখ (ঐচ্ছিক)" value={values.endsAt} onChange={change("endsAt")} />
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">ফাইল (PDF বা ছবি, সর্বোচ্চ {MAX_FILES}টি, প্রতিটা ১০ MB পর্যন্ত)</p>
          {files.map((file) => (
            <div key={file.publicId} data-notice-file={file.name} className="flex items-center justify-between gap-2 rounded-xl border border-border px-3 py-2 text-sm">
              <span className="flex min-w-0 items-center gap-2">
                <FileText className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                <span className="min-w-0 truncate">{file.name}</span>
                <span className="shrink-0 text-xs text-muted">{sizeText(file.size)}</span>
              </span>
              <button type="button" aria-label={`Remove ${file.name}`} onClick={() => setFiles((prev) => prev.filter(({ publicId }) => publicId !== file.publicId))} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted hover:text-danger">
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ))}
          {files.length < MAX_FILES && (
            <>
              <input ref={inputRef} id="noticeFiles" type="file" accept={ACCEPT} multiple className="hidden" onChange={handlePick} />
              <Button variant="outline" size="sm" className="w-fit" isLoading={isUploading} onClick={() => inputRef.current?.click()}>
                <Paperclip className="h-4 w-4" aria-hidden="true" />
                ফাইল যোগ
              </Button>
            </>
          )}
        </div>

        {values.kind === "Urgent" && <p className="text-xs text-muted">জরুরি নোটিশ কমিটির সবার ইমেইলেও যাবে।</p>}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isCreating || isUpdating} disabled={isUploading}>
            {isNew ? "নোটিশ দিন" : "Save"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
