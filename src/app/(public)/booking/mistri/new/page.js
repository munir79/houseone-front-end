import Image from "next/image";
import { HandCoins, Hand, PhoneCall, PenLine } from "lucide-react";
import JobPostForm from "@/components/job/JobPostForm";
import { MISTRI_HERO_IMAGE } from "@/lib/mistriOptions";
import { fetchWorkTypes } from "@/lib/publicMistri";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

const STEPS = [
  { icon: PenLine, label: "কাজ লিখুন" },
  { icon: Hand, label: "মিস্ত্রিরা \"আমি পারব\" বলবেন" },
  { icon: PhoneCall, label: "পছন্দের জনকে ফোন" },
];

export const metadata = { title: "মিস্ত্রি ডাকুন — কাজ পোস্ট করুন · Grihox", alternates: { canonical: "/booking/mistri/new" } };

// মিস্ত্রি ডাকুন — কাজ লিখুন, কাছের মিস্ত্রিরা সাড়া দেবেন; দাম ফোনে ঠিক
export default async function NewJobPostPage() {
  const workTypes = await fetchWorkTypes().catch(() => []);

  return (
    <>
      <section className="relative isolate overflow-hidden bg-sidebar">
        <Image src={MISTRI_HERO_IMAGE} alt="" fill priority sizes="100vw" className="-z-20 object-cover object-[78%_center]" />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-sidebar/95 via-sidebar/80 to-sidebar/30" />
        <div className="mx-auto flex max-w-4xl flex-col gap-4 px-4 pt-8 pb-20 md:pt-12 md:pb-24">
          <div className="max-w-xl">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-sidebar-accent">
              <HandCoins className="h-4 w-4" aria-hidden="true" />
              বিনামূল্যে · মাঝখানে কোনো টাকা নেই
            </p>
            <h1 className="mt-2 text-3xl leading-tight font-bold tracking-tight text-sidebar-foreground sm:text-4xl">মিস্ত্রি ডাকুন</h1>
            <p className="mt-2 text-sm text-sidebar-foreground/90 sm:text-base">কাজটা লিখুন — কাছের মিস্ত্রিরা সাড়া দেবেন। রেটিং আর কাজ দেখে পছন্দের জনকে ফোন করুন, দাম নিজেরা ঠিক করুন।</p>
          </div>
          <ol data-job-steps className="flex flex-wrap gap-2">
            {STEPS.map(({ icon: Icon, label }, index) => (
              <li key={label} className="flex items-center gap-2 rounded-full border border-sidebar-foreground/20 bg-sidebar-foreground/10 py-1 pr-3 pl-1 text-sm font-medium text-sidebar-foreground backdrop-blur-md">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-sidebar-accent text-xs font-bold text-sidebar">{toBanglaNumber(index + 1)}</span>
                <Icon className="h-4 w-4 text-sidebar-accent" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <div className="relative mx-auto -mt-12 w-full max-w-4xl px-4 pb-10 md:-mt-14">
        <div className="rounded-3xl bg-background p-3 shadow-card md:p-5">
          <JobPostForm workTypes={workTypes} />
        </div>
      </div>
    </>
  );
}
