import Image from "next/image";
import { HandCoins, Hand, PhoneCall, PenLine } from "lucide-react";
import JobPostForm from "@/components/job/JobPostForm";
import { MISTRI_HERO_IMAGE } from "@/lib/mistriOptions";
import { fetchMistri, fetchWorkTypes } from "@/lib/publicMistri";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

const STEPS = [
  { icon: PenLine, label: "কাজ লিখুন" },
  { icon: Hand, label: "মিস্ত্রিরা \"আমি পারব\" বলবেন" },
  { icon: PhoneCall, label: "পছন্দের জনকে ফোন" },
];

export const metadata = { title: "মিস্ত্রি ডাকুন — কাজ পোস্ট করুন · Grihox", alternates: { canonical: "/booking/mistri/new" } };

// মিস্ত্রি ডাকুন — কাজ লিখুন, কাছের মিস্ত্রিরা সাড়া দেবেন; দাম ফোনে ঠিক
// ?to=মিস্ত্রির code — Free মিস্ত্রিকে "অনুরোধ পাঠান"; শুধু তিনি দেখেন, তাঁর কাজের ধরন থেকে বাছা
export default async function NewJobPostPage({ searchParams }) {
  const params = await searchParams;
  const workTypes = await fetchWorkTypes().catch(() => []);
  const target = typeof params.to === "string" && /^[a-z0-9]{6}$/.test(params.to) ? await fetchMistri(params.to).catch(() => null) : null;
  const direct = target ? { code: target.code, name: target.name, workTypes: target.workTypes.map(({ _id }) => String(_id)) } : null;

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
            <h1 className="mt-2 text-3xl leading-tight font-bold tracking-tight text-sidebar-foreground sm:text-4xl">{direct ? `${direct.name} কে কাজ পাঠান` : "মিস্ত্রি ডাকুন"}</h1>
            <p className="mt-2 text-sm text-sidebar-foreground/90 sm:text-base">{direct ? "কাজটা লিখুন — শুধু তিনি দেখবেন। সাড়া দিলে দুজনে দুজনের নম্বর পাবেন। ৬ ঘণ্টায় সাড়া না এলে কাছের ৩ জন Pro দেখাব।" : "কাজটা লিখুন — কাছের মিস্ত্রিরা সাড়া দেবেন। রেটিং আর কাজ দেখে পছন্দের জনকে ফোন করুন, দাম নিজেরা ঠিক করুন।"}</p>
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
          <JobPostForm workTypes={direct ? workTypes.filter(({ _id }) => direct.workTypes.includes(String(_id))) : workTypes} direct={direct} />
        </div>
      </div>
    </>
  );
}
