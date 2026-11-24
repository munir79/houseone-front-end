"use client";

import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import Textarea from "@/components/ui/Textarea";
import { cn } from "@/lib/cn";

// বাতিলের কারণ — তালিকা থেকে বাছা, "অন্য কারণ" হলে লেখা; দাগ পড়লে আগে থেকে বলা
// reasons — { key: লেখা }; warning — দাগের সতর্কতা (না থাকলে null)
const CancelReasonModal = ({ title, reasons, warning, isLoading, onSubmit, onClose }) => {
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");

  const handleSubmit = () => {
    if (!reason) return toast.error("কারণ বাছুন");
    if (reason === "other" && !note.trim()) return toast.error("কারণ লিখুন");
    onSubmit({ reason, note });
  };

  return (
    <Modal title={title} onClose={onClose}>
      <div data-cancel-form className="flex flex-col gap-3">
        {warning && (
          <p className="flex items-start gap-2 rounded-xl border border-warning/40 bg-warning-soft px-3 py-2.5 text-sm text-warning-foreground">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {warning}
          </p>
        )}
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm text-muted">কেন বাতিল করছেন?</legend>
          {Object.entries(reasons).map(([key, label]) => (
            <label key={key} className={cn("flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-3 text-sm", reason === key ? "border-primary bg-primary-soft" : "border-border")}>
              <input type="radio" name="cancelReason" value={key} checked={reason === key} onChange={() => setReason(key)} className="h-4 w-4 accent-primary" />
              {label}
            </label>
          ))}
        </fieldset>
        {reason === "other" && <Textarea id="cancelNote" label="কারণ" rows={2} maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} />}
        <Button variant="danger" isLoading={isLoading} onClick={handleSubmit} className="w-full">
          বাতিল করুন
        </Button>
      </div>
    </Modal>
  );
};

export default CancelReasonModal;
