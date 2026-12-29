"use client";

import { useEffect, useRef, useState } from "react";
import { FileText, Loader2, LockKeyhole, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Panel } from "@/components/provider/FormParts";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { useDrawerClose } from "@/components/ui/Drawer";
import { cn } from "@/lib/cn";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { MAX_FILE_BYTES, uploadFile } from "@/lib/uploadFile";
import { compressImage } from "@/lib/uploadImage";
import { VERIFY_UI } from "@/lib/verificationDocs";
import { useGetUploadSignatureMutation } from "@/redux/features/location/locationApi";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ACCEPT = [...IMAGE_TYPES, "application/pdf"].join(",");
// সিগনেচার কয়েক মিনিট চলে — একই drawer এ কয়েকটা ফাইলে একটাই
const SIGNATURE_MS = 4 * 60 * 1000;
const todayPlus = (days) => new Date(Date.now() + 6 * 3600000 + days * 86400000).toISOString().slice(0, 10);

// একটা ফাইলের ঘর — ছবি হলে ফোনের কপিটাই দেখায় (private ফাইলের লিংক নেই), PDF হলে নাম
const FileTile = ({ file, onRemove, removeLabel }) => (
  <li data-doc-file className="relative flex h-28 flex-col items-center justify-center gap-1 overflow-hidden rounded-lg border border-border bg-surface text-center shadow-input">
    {file.preview ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={file.preview} alt={file.name} className="absolute inset-0 h-full w-full object-cover" />
    ) : (
      <>
        <FileText className="h-7 w-7 text-primary" aria-hidden="true" />
        <span className="line-clamp-2 px-2 text-xs break-all text-muted">{file.name || file.format.toUpperCase()}</span>
      </>
    )}
    <button type="button" onClick={onRemove} aria-label={removeLabel} className="absolute top-1 right-1 flex h-9 w-9 items-center justify-center rounded-md bg-surface/95 text-muted shadow-card hover:text-danger">
      <Trash2 className="h-4 w-4" aria-hidden="true" />
    </button>
  </li>
);

// কাগজ জমা — নম্বর, মেয়াদ (থাকলে), ফাইল; সেভ হলে drawer বন্ধ
// doc — backend এর ঘর (key, hasExpiry, maxFiles, savedNumber), text — নাম আর ব্যাখ্যা
const DocumentForm = ({ doc, text, onSubmit, isSaving, lang = "en" }) => {
  const ui = VERIFY_UI[lang];
  const close = useDrawerClose();
  const [number, setNumber] = useState(doc.savedNumber ?? "");
  const [expiresAt, setExpiresAt] = useState("");
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(0);
  const [errors, setErrors] = useState({});
  const inputRef = useRef(null);
  const signatureRef = useRef(null);
  const [getSignature] = useGetUploadSignatureMutation();

  // বন্ধ হলে ফোনের কপির লিংক ছেড়ে দেওয়া
  const filesRef = useRef(files);
  useEffect(() => {
    filesRef.current = files;
  });
  useEffect(() => () => filesRef.current.forEach(({ preview }) => preview && URL.revokeObjectURL(preview)), []);

  const signature = async () => {
    const cached = signatureRef.current;
    if (cached && Date.now() - cached.at < SIGNATURE_MS) return cached.value;
    const value = (await getSignature("verification").unwrap()).data;
    signatureRef.current = { value, at: Date.now() };
    return value;
  };

  const handleFiles = async (event) => {
    const picked = [...(event.target.files ?? [])].slice(0, doc.maxFiles - files.length);
    event.target.value = "";
    for (const file of picked) {
      const isImage = IMAGE_TYPES.includes(file.type);
      if (!isImage && file.type !== "application/pdf") {
        toast.error(ui.badType);
        continue;
      }
      if (file.size > MAX_FILE_BYTES) {
        toast.error(ui.tooBig(file.name));
        continue;
      }
      setUploading((count) => count + 1);
      try {
        const body = isImage ? await compressImage(file).catch(() => file) : file;
        const uploaded = await uploadFile(body, await signature());
        setFiles((prev) => [...prev, { ...uploaded, name: file.name, preview: isImage ? URL.createObjectURL(file) : "" }]);
        setErrors((prev) => ({ ...prev, files: "" }));
      } catch (err) {
        toast.error(getErrorMessage(err, ui.uploadFailed));
      } finally {
        setUploading((count) => count - 1);
      }
    }
  };

  const removeFile = (index) =>
    setFiles((prev) => {
      if (prev[index].preview) URL.revokeObjectURL(prev[index].preview);
      return prev.filter((_, at) => at !== index);
    });

  const validate = () => {
    const next = {};
    const clean = number.trim();
    if (!clean) next.number = ui.needNumber(text.numberLabel);
    else if (text.numeric && !/^(\d{10}|\d{13}|\d{17})$/.test(clean.replace(/[\s-]/g, ""))) next.number = ui.nidDigits;
    if (doc.hasExpiry && !expiresAt) next.expiresAt = ui.needExpiry;
    if (files.length === 0) next.files = ui.needFiles;
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    const done = await onSubmit({
      doc: doc.key,
      number: number.trim(),
      ...(doc.hasExpiry ? { expiresAt } : {}),
      files: files.map(({ publicId, version, signature: sign, format, name }) => ({ publicId, version, signature: sign, format, name })),
    });
    if (done) close();
  };

  const isFull = files.length >= doc.maxFiles;

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <p className="flex items-start gap-2.5 rounded-xl border border-primary/15 bg-primary-soft/70 px-3 py-2.5 text-sm text-primary">
        <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          {ui.privateNote}
          {doc.key === "nid" && ui.nidNote}
        </span>
      </p>

      <Panel icon={FileText} title={ui.details} hint={text.hint}>
        <Input id="docNumber" label={text.numberLabel} placeholder={text.numberPlaceholder} inputMode={text.numeric ? "numeric" : "text"} autoComplete="off" maxLength={40} value={number} error={errors.number} onChange={(e) => setNumber(e.target.value)} />
        {doc.hasExpiry && <Input id="docExpiry" type="date" label={ui.validLabel} min={todayPlus(1)} max={todayPlus(365 * 6)} value={expiresAt} error={errors.expiresAt} onChange={(e) => setExpiresAt(e.target.value)} />}
      </Panel>

      <Panel icon={Plus} title={ui.filesTitle} hint={ui.filesHint(text.files, doc.maxFiles)}>
        <input ref={inputRef} type="file" accept={ACCEPT} multiple={doc.maxFiles > 1} onChange={handleFiles} aria-label={ui.addFiles(text.short)} className="hidden" />
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {files.map((file, index) => (
            <FileTile key={file.publicId} file={file} removeLabel={ui.remove(file.name)} onRemove={() => removeFile(index)} />
          ))}
          {!isFull && (
            <li>
              <button
                type="button"
                data-doc-add
                disabled={uploading > 0}
                onClick={() => inputRef.current?.click()}
                className={cn("flex h-28 w-full flex-col items-center justify-center gap-1 rounded-lg border border-dashed bg-surface/70 text-sm font-semibold text-primary transition-colors hover:border-primary hover:bg-surface", errors.files ? "border-danger" : "border-primary/40")}
              >
                {uploading > 0 ? <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" /> : <Plus className="h-6 w-6" aria-hidden="true" />}
                {uploading > 0 ? ui.uploading : ui.addFile}
              </button>
            </li>
          )}
        </ul>
        {errors.files && <p className="text-sm text-danger">{errors.files}</p>}
      </Panel>

      <div data-form-actions className="sticky bottom-0 z-20 -mx-4 -mb-5 flex justify-end gap-3 border-t border-border bg-canvas/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <Button variant="secondary" onClick={close}>
          {ui.cancel}
        </Button>
        <Button type="submit" isLoading={isSaving} disabled={uploading > 0} className="flex-1 sm:flex-none">
          {ui.sendForCheck}
        </Button>
      </div>
    </form>
  );
};

export default DocumentForm;
