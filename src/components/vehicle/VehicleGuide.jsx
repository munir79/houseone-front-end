import Link from "next/link";
import { Check, ChevronDown, ClipboardEdit, Handshake, ListChecks } from "lucide-react";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

const STEPS = [
  { icon: ClipboardEdit, title: "একবার লিখুন", text: "কোথা থেকে কোথায়, কবে, কত মাল — ২ মিনিটে।" },
  { icon: ListChecks, title: "কয়েকটা দাম দেখুন", text: "কাছের গাড়িওয়ালারা দাম পাঠান — রেটিং আর শেষ করা কাজ পাশেই।" },
  { icon: Handshake, title: "একজনকে বাছুন", text: "বাছলেই দুজনে নম্বর পান — বাকি কথা সরাসরি।" },
];

// কেন Grihox — ফলাফলের উপরে এক লাইনে ছোট করে, নিচে বিস্তারিত
const TRUST = [
  { short: "কমিশন নেই", title: "কোনো কমিশন নেই", text: "টাকা সরাসরি গাড়িওয়ালাকে — Grihox কিছু কাটে না" },
  { short: "সরাসরি কল", title: "সরাসরি কথা", text: "কল বা WhatsApp — মাঝখানে কেউ নেই" },
  { short: "দাম গোপন", title: "গোপন দাম", text: "কেউ কারও দাম দেখেন না, তাই প্রত্যেকে নিজের ঠিক দাম বলেন" },
  { short: "রেটিং দেখে বাছুন", title: "রেটিং আর শেষ করা কাজ", text: "শুধু সত্যিকারের বুকিংয়ের পরে রেটিং — ভ্যান থেকে বড় ট্রাক, প্যাকিং ও লোকসহ" },
];

// প্রশ্ন ও উত্তর — আমাদের নিজের নিয়ম অনুযায়ী
const FAQ = [
  { q: "কত দিন আগে বুক করা যায়?", a: "আগামীকাল থেকে ৩০ দিনের মধ্যে যেকোনো দিন। আজকেই গাড়ি লাগলে নিচের তালিকা থেকে সরাসরি ফোন করুন।" },
  { q: "দাম পেতে কত সময় লাগে?", a: "অনুরোধ দিলেই কাছের গাড়িওয়ালারা নোটিশ পান — শহরে সাধারণত কয়েক ঘণ্টার মধ্যে দাম আসে। দাম কম এলে ২ ঘণ্টা পরপর আরও গাড়িওয়ালাকে জানানো হয়। রাত ১১টা থেকে সকাল ৭টা কাউকে নোটিশ পাঠানো হয় না।" },
  { q: "শুধু লেবার নেওয়া যায়?", a: "হ্যাঁ। ফর্মে 'শুধু লেবার' বাছুন — যাঁদের মালামাল তোলার লোক আছে তাঁরা দাম দেবেন।" },
  { q: "তোলা আর নামানো — দুই জায়গাতেই লেবার পাওয়া যাবে?", a: "যাবে। ফর্মে দুটো আলাদা ঘর আছে — তোলার জায়গায় আর নামানোর জায়গায়। দূরের শিফটিংয়ে (যেমন ঢাকা থেকে ময়মনসিংহ) দুটোই বাছুন, নোটে বিস্তারিত লিখুন।" },
  { q: "দাম কীভাবে ঠিক হয়?", a: "গাড়িওয়ালারা নিজেরা দাম দেন — দূরত্ব, মাল, তলা আর লিফট দেখে। কেউ কারও দাম দেখেন না, তাই প্রত্যেকে নিজের ঠিক দাম বলেন। মালের ছবি দিলে দাম আরও ঠিক আসে।" },
  { q: "টাকা কীভাবে দিতে হয়?", a: "সরাসরি গাড়িওয়ালাকে — নগদ বা bKash। Grihox কোনো টাকা নেয় না, কোনো কমিশনও নেই। অগ্রিম দিলে রসিদ বা bKash-এর প্রমাণ রাখুন।" },
  { q: "বাতিল করলে কী হয়?", a: "দাম আসার সময় বা বাছার ২ ঘণ্টার মধ্যে বাতিল করলে কিছু হয় না। পরে বাতিল করলে আপনার হিসাবে দাগ পড়ে — কাজের ২৪ ঘণ্টার কম আগে হলে ভারী দাগ। গাড়িওয়ালা বাতিল করলে আপনার অনুরোধ আবার খুলে যায়, আগের দামগুলো ফিরে আসে।" },
  { q: "গাড়ি না এলে?", a: "কাজের দিন থেকে ২ দিন পর্যন্ত বুকিং পাতায় 'গাড়ি আসেনি' চাপুন। এটা গাড়িওয়ালার হিসাবে সবচেয়ে ভারী দাগ — বারবার হলে তিনি আর বিড দিতে পারেন না।" },
];

// ফলাফলের ঠিক উপরে — জায়গা না খেয়ে ভরসার কথা
export const TrustStrip = () => (
  <ul data-vehicle-trust className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted">
    {TRUST.map(({ short }) => (
      <li key={short} className="flex items-center gap-1.5">
        <Check className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
        {short}
      </li>
    ))}
  </ul>
);

// কীভাবে কাজ করে আর কেন Grihox — একটা অংশে; বাঁয়ে ৩ ধাপ, ডানে ছোট তালিকা
export const HowItWorks = () => (
  <section data-vehicle-how className="grid gap-6 rounded-3xl border border-border bg-surface p-5 md:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
    <div className="flex flex-col gap-4">
      <h2 className="text-xl font-bold">বাসা বদলে দাম নিন — কীভাবে কাজ করে</h2>
      <ol className="flex flex-col gap-3">
        {STEPS.map(({ icon: Icon, title, text }, index) => (
          <li key={title} className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{toBanglaNumber(index + 1)}</span>
            <span className="min-w-0">
              <span className="flex items-center gap-1.5 font-semibold">
                <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
                {title}
              </span>
              <span className="block text-sm text-muted">{text}</span>
            </span>
          </li>
        ))}
      </ol>
      <Link href="/booking/new" className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover sm:w-fit">
        শিফটিং বুক করুন — দাম নিন
      </Link>
    </div>
    <ul className="flex flex-col gap-3 rounded-2xl bg-primary-soft p-4">
      {TRUST.map(({ title, text }) => (
        <li key={title} className="flex items-start gap-2.5">
          <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span className="min-w-0">
            <span className="block text-sm font-semibold">{title}</span>
            <span className="block text-xs text-muted">{text}</span>
          </span>
        </li>
      ))}
    </ul>
  </section>
);

// প্রশ্ন — প্রথম ৪টা খোলা তালিকায়, বাকিগুলো এক চাপে; একসাথে একটাই খোলা থাকে
const SHOWN_FAQ = 4;
const FaqItem = ({ q, a }) => (
  <details name="vehicle-faq" data-faq-item className="group px-4 py-3">
    <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between gap-3 font-semibold [&::-webkit-details-marker]:hidden">
      {q}
      <ChevronDown className="h-4 w-4 shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden="true" />
    </summary>
    <p className="pt-1 pb-2 text-sm text-muted">{a}</p>
  </details>
);

export const VehicleFaq = () => (
  <section data-vehicle-faq className="flex flex-col gap-3">
    <h2 className="text-xl font-bold">প্রশ্ন ও উত্তর</h2>
    <div className="divide-y divide-border rounded-2xl border border-border bg-surface">
      {FAQ.slice(0, SHOWN_FAQ).map((item) => (
        <FaqItem key={item.q} {...item} />
      ))}
      <details data-faq-more className="group/more">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-center gap-1.5 px-4 text-sm font-semibold text-primary group-open/more:hidden [&::-webkit-details-marker]:hidden">
          আরও {toBanglaNumber(FAQ.length - SHOWN_FAQ)}টা প্রশ্ন দেখুন
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
        </summary>
        <div className="divide-y divide-border">
          {FAQ.slice(SHOWN_FAQ).map((item) => (
            <FaqItem key={item.q} {...item} />
          ))}
        </div>
      </details>
    </div>
  </section>
);
