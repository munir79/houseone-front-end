"use client";

import { useState } from "react";
import Link from "next/link";
import { BookmarkPlus, FileText, Lock, Settings2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { BUILD_NEEDS, labelOf } from "@/lib/buildOptions";
import { cn } from "@/lib/cn";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { useCreateResponseTemplateMutation, useGetResponseTemplatesQuery } from "@/redux/features/engineer/engineerApi";

const NAME_MAX = 30;
export const TEMPLATES_PATH = "/engineer/settings?tab=templates";
// প্রথমবার — দুটো উদাহরণ; চাপলে লেখায় বসে, তারপর "Save as template"
export const EXAMPLES = [
  { name: "New building", text: "আমরা {area} এর কাছে কয়েকটা বাড়ি বানিয়েছি। নকশা থেকে চাবি হাতে দেওয়া পর্যন্ত পুরো কাজ নিজেদের টিম দিয়ে করি। নিচের প্রকল্পগুলো দেখুন।" },
  { name: "Renovation", text: "{need} এর কাজ আমরা নিয়মিত করি। আগে এসে দেখে খরচের হিসাব দিই, তারপর কাজ শুরু করি। নিচে আমাদের একই ধরনের কাজ দেখুন।" },
];

// {area} আর {need} — lead অনুযায়ী; গ্রাহক বাংলায় পড়েন, তাই কাজের নাম বাংলায়
export const fillTemplate = (text, lead) => (lead ? text.replaceAll("{area}", lead.areaName ?? "").replaceAll("{need}", labelOf(BUILD_NEEDS, lead.need)) : text);

const CHIP = "inline-flex min-h-9 max-w-full items-center gap-1.5 rounded-full border px-3 text-sm font-semibold transition-colors";

// সাড়ার লেখার উপরে — জমানো লেখা chip হিসেবে, এক চাপে বসে; "Save this note" আর Settings এ "Manage"
// note — এখনকার লেখা (জমানোর জন্য), onUse(text, templateId, projectIds) — chip চাপলে লেখা বদলায়, Fixed প্রকল্প থাকলে সেগুলোও বাছা হয়
const ResponseTemplates = ({ lead, note, onUse }) => {
  const { data } = useGetResponseTemplatesQuery();
  const [createTemplate, { isLoading: isCreating }] = useCreateResponseTemplateMutation();
  const [saveName, setSaveName] = useState(null);
  const templates = data?.data?.templates ?? [];
  const max = data?.data?.max ?? 2;
  const isFull = templates.length >= max;
  const usable = templates.filter(({ isLocked }) => !isLocked);
  const cleanNote = note.trim();
  const canSave = cleanNote && !isFull && !templates.some(({ text }) => fillTemplate(text, lead).trim() === cleanNote);

  const saveCurrent = async () => {
    try {
      await createTemplate({ name: saveName, text: cleanNote }).unwrap();
      toast.success("Template saved");
      setSaveName(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not save the template."));
    }
  };

  if (!data) return null;

  return (
    <div data-templates className="flex flex-col gap-2 rounded-xl border border-primary/12 bg-primary-soft/50 p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-sm font-semibold text-primary">
          <FileText className="h-4 w-4" aria-hidden="true" />
          {templates.length ? "Your templates" : "Start with an example"}
        </p>
        <Link href={TEMPLATES_PATH} data-templates-manage className="flex min-h-9 items-center gap-1 rounded-md px-2 text-xs font-semibold text-primary hover:bg-surface">
          <Settings2 className="h-3.5 w-3.5" aria-hidden="true" />
          Manage
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {(templates.length ? templates : EXAMPLES).map((template) => (
          <button key={template._id ?? template.name} type="button" data-template-chip={template.name} disabled={template.isLocked} title={template.isLocked ? "Locked on the Free plan" : undefined} onClick={() => onUse(fillTemplate(template.text, lead), template._id ?? null, (template.projects ?? []).map(({ _id }) => String(_id)))} className={cn(CHIP, "disabled:cursor-not-allowed disabled:opacity-50", templates.length ? "border-primary/30 bg-surface text-primary hover:border-primary" : "border-dashed border-primary/40 bg-surface/70 text-primary hover:border-primary")}>
            {!templates.length && <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
            {template.isLocked && <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
            <span className="truncate">{template.name}</span>
          </button>
        ))}
      </div>
      <p className="text-xs text-muted">{usable.some(({ projects }) => projects.length) ? "Tap one to fill the note and its projects, then change anything." : "Tap one to fill the note, then change anything."}</p>

      {/* এখনকার লেখা জমানো */}
      {saveName === null ? (
        canSave && (
          <button type="button" data-template-save onClick={() => setSaveName("")} className="flex w-fit items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
            <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
            Save this note as a template
          </button>
        )
      ) : (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <Input id="saveTemplateName" label="Template name" compact maxLength={NAME_MAX} placeholder="e.g. New building" value={saveName} onChange={(e) => setSaveName(e.target.value)} className="flex-1" />
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => setSaveName(null)}>
              Cancel
            </Button>
            <Button size="sm" data-template-save-confirm isLoading={isCreating} disabled={!saveName.trim()} onClick={saveCurrent}>
              Save
            </Button>
          </div>
        </div>
      )}
      {isFull && cleanNote && <p className="text-xs text-muted">You have {max} templates — delete one in Manage to save a new one.</p>}
    </div>
  );
};

export default ResponseTemplates;
