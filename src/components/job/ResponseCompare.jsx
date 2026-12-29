"use client";

import { BadgeCheck } from "lucide-react";
import Modal from "@/components/ui/Modal";
import { cn } from "@/lib/cn";
import { comeText } from "@/lib/jobOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

const dash = <span className="text-muted">—</span>;
const COME_ORDER = { today: 0, tomorrow: 1, week: 2 };

// কোন সারিতে সবচেয়ে ভালো — রেটিং, কাজ পাওয়া, অভিজ্ঞতা, দূরত্ব, কবে আসবেন; ভিজিট চার্জে কখনো নয়
const bestOf = (responses, valueOf, pick = Math.max) => {
  const values = responses.map(valueOf).filter((value) => value !== null && value !== undefined);
  if (values.length < 2) return null;
  const best = pick(...values);
  return values.filter((value) => value === best).length === values.length ? null : best;
};

const ROWS = [
  { key: "come", label: "কবে আসবেন", value: (r) => COME_ORDER[r.comeWhen], pick: Math.min, cell: (r) => comeText(r.comeWhen) },
  { key: "visit", label: "ভিজিট চার্জ", cell: (r) => (r.mistri.visitCharge !== null && r.mistri.visitCharge !== undefined ? `৳${toBanglaNumber(r.mistri.visitCharge.toLocaleString("en-IN"))}` : dash) },
  { key: "rating", label: "রেটিং", value: (r) => (r.mistri.ratingCount ? r.mistri.ratingAvg : null), cell: (r) => (r.mistri.ratingCount ? `★ ${toBanglaNumber(r.mistri.ratingAvg.toFixed(1))} (${toBanglaNumber(r.mistri.ratingCount)})` : "নতুন") },
  { key: "hired", label: "Grihox এ কাজ পেয়েছেন", value: (r) => r.mistri.jobsHired ?? 0, cell: (r) => `${toBanglaNumber(r.mistri.jobsHired ?? 0)}টা` },
  { key: "experience", label: "অভিজ্ঞতা", value: (r) => r.mistri.experienceYears ?? null, cell: (r) => (r.mistri.experienceYears ? `${toBanglaNumber(r.mistri.experienceYears)} বছর` : dash) },
  { key: "distance", label: "কত দূরে", value: (r) => r.distance, pick: Math.min, cell: (r) => (r.distance !== null && r.distance !== undefined ? `${toBanglaNumber((r.distance / 1000).toFixed(1))} কিমি` : dash) },
  {
    key: "verified",
    label: "কাগজ যাচাই",
    cell: (r) =>
      r.mistri.isVerified ? (
        <span className="inline-flex items-center gap-1 font-semibold text-success-foreground">
          <BadgeCheck className="h-4 w-4" aria-hidden="true" />
          হ্যাঁ
        </span>
      ) : (
        "এখনো না"
      ),
  },
  { key: "photos", label: "কাজের ছবি দেখিয়েছেন", cell: (r) => (r.photos?.length ? `${toBanglaNumber(r.photos.length)}টা` : dash) },
];

// সব সাড়া পাশাপাশি — প্রতিটা কলাম একজন মিস্ত্রি; ফোনে পাশে সরানো যায়, বাঁয়ের নাম আটকে থাকে
const ResponseCompare = ({ responses, canContact, isOpen, onContact, onClose }) => {
  const best = Object.fromEntries(ROWS.filter((row) => row.value).map((row) => [row.key, bestOf(responses, row.value, row.pick)]));
  return (
    <Modal title="সব সাড়া তুলনা" size="xl" onClose={onClose}>
      <div data-response-compare className="-mx-5 overflow-x-auto">
        <table className="w-full min-w-max border-separate border-spacing-0 text-sm">
          <thead>
            <tr>
              <th className="sticky left-0 z-10 bg-surface px-3 py-2" />
              {responses.map((response) => (
                <th key={response._id} scope="col" className="min-w-36 border-b border-border px-3 py-2 text-left align-bottom">
                  <span className="flex items-center gap-1 font-bold">
                    <span className="max-w-40 truncate">{response.mistri.name}</span>
                    {response.mistri.isVerified && <BadgeCheck className="h-4 w-4 shrink-0 text-success" aria-label="যাচাই করা" />}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.key} data-compare-row={row.key}>
                <th scope="row" className="sticky left-0 z-10 border-b border-border bg-surface px-3 py-2 text-left text-xs font-semibold whitespace-nowrap text-muted shadow-[1px_0_0_var(--color-border)]">
                  {row.label}
                </th>
                {responses.map((response) => {
                  const isBest = row.value && best[row.key] !== null && row.value(response) === best[row.key];
                  return (
                    <td key={response._id} data-best={isBest || undefined} className={cn("border-b border-border px-3 py-2 align-top", isBest && "bg-success-soft/70 font-semibold text-success-foreground")}>
                      {row.cell(response)}
                    </td>
                  );
                })}
              </tr>
            ))}
            {isOpen && (
              <tr>
                <th className="sticky left-0 z-10 bg-surface px-3 py-3" />
                {responses.map((response) => (
                  <td key={response._id} className="px-3 py-3">
                    {response.contactedAt ? (
                      <span className="text-xs font-semibold text-success-foreground">যোগাযোগ হয়েছে</span>
                    ) : (
                      <button type="button" data-compare-contact={response.mistri.name} disabled={!canContact} onClick={() => onContact(response)} className="inline-flex min-h-10 w-full items-center justify-center rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground hover:bg-primary-hover disabled:opacity-50">
                        যোগাযোগ করুন
                      </button>
                    )}
                  </td>
                ))}
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-muted">সবুজ ঘর — ওই সারিতে সবচেয়ে ভালো। ভিজিট চার্জ পাশাপাশি দেখুন, তবে শুধু কম চার্জ দেখে নয় — রেটিং আর কাজের অভিজ্ঞতাও দেখুন।</p>
    </Modal>
  );
};

export default ResponseCompare;
