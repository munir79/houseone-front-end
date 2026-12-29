import { BadgeCheck, BarChart3, BellRing, Camera, Clock, Hand, MapPin, PhoneCall, QrCode, Star, Wrench, Zap } from "lucide-react";
import WhyJoinPage from "@/components/forPage/WhyJoinPage";
import { readJson } from "@/lib/publicProvider";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { PUBLIC_BILLING_PLANS } from "@/utils/url";

export const metadata = {
  title: "মিস্ত্রিদের জন্য Grihox — নিজের এলাকার কাজ, কোনো কমিশন নেই",
  description: "ইলেকট্রিশিয়ান, প্লাম্বার, রং মিস্ত্রি, AC মিস্ত্রিসহ সব মিস্ত্রি — কাছের কাজের খবর ফোনে পান, \"আমি পারব\" চাপুন, গ্রাহক সরাসরি কল করবে। ৩০ দিন ফ্রি।",
  alternates: { canonical: "/for/mistri" },
};

const LABELS = {
  joinTip: "কেন যোগ দেবেন?",
  withGrihox: "Grihox এ:",
  problemsEyebrow: "এই সমস্যাগুলো চেনা লাগে?",
  problemsTitle: "ভালো কাজ জানেন, কিন্তু কাজ পাওয়াই কঠিন",
  featuresEyebrow: "মিস্ত্রিদের জন্য বানানো",
  featuresTitle: "কাজ খুঁজতে হবে না, কাজ আপনাকে খুঁজবে",
  featuresText: "ইলেকট্রিক, প্লাম্বিং, রং, AC, কাঠ, টাইলস — যে কাজই করুন, কাছের গ্রাহক আপনাকে পাবে।",
  stepsEyebrow: "শুরু করুন",
  stepsTitle: "৫ মিনিটে profile তৈরি",
  pricingEyebrow: "দাম",
  fullPricing: "সব দাম দেখুন",
  faqTitle: "মিস্ত্রিরা যা জানতে চান",
};

const taka = (amount) => `৳${toBanglaNumber(Number(amount).toLocaleString("en-IN"))}`;

// ফোনে নতুন কাজের খবরের ছোট নমুনা — ছবি নয়
const JobMock = () => (
  <div aria-hidden="true" data-mistri-mock className="mx-auto w-full max-w-sm rounded-[2rem] bg-linear-to-br from-sidebar to-sidebar-end p-3 shadow-2xl">
    <div className="rounded-[1.6rem] bg-background p-4">
      <p className="flex items-center gap-1.5 text-xs font-semibold text-primary">
        <BellRing className="h-4 w-4" />
        নতুন কাজ · এইমাত্র
      </p>
      <div className="mt-3 rounded-2xl bg-surface p-4 shadow-card">
        <p className="text-base font-bold">ফ্যানের লাইন আর ২টা সুইচ ঠিক করা</p>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
          <MapPin className="h-4 w-4" />
          মিরপুর ১০ · ১.২ কিমি দূরে
        </p>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
          <Clock className="h-4 w-4" />
          আজ বিকেলে
        </p>
        <p className="mt-3 flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground">
          <Hand className="h-4 w-4" />
          আমি পারব
        </p>
      </div>
      <div className="mt-3 flex items-center justify-between rounded-2xl bg-surface p-3 shadow-card">
        <span className="flex items-center gap-2 text-sm font-semibold">
          <PhoneCall className="h-4 w-4 text-primary" />
          গ্রাহক কল করেছেন
        </span>
        <span className="flex items-center gap-1 rounded-full bg-warning-soft px-2 py-0.5 text-xs font-bold text-warning-foreground">
          <Star className="h-3.5 w-3.5" />
          ৪.৮
        </span>
      </div>
    </div>
  </div>
);

// মিস্ত্রিদের জন্য কেন Grihox — বাংলায়; দাম backend থেকে
export default async function ForMistriPage() {
  const plans = await readJson(await fetch(PUBLIC_BILLING_PLANS, { next: { revalidate: 300 } })).catch(() => null);
  const mistri = plans?.products?.mistri;
  const pro = mistri?.plans?.pro?.price ?? { 1: 199, 12: 1990 };
  const trialDays = mistri?.trialDays ?? 30;

  const page = {
    key: "mistri",
    labels: LABELS,
    hero: {
      icon: Wrench,
      eyebrow: "মিস্ত্রিদের জন্য",
      title: "নিজের এলাকার কাজ পান, সরাসরি গ্রাহকের কাছ থেকে",
      text: "কাছের কেউ কাজের পোস্ট দিলেই খবর পাবেন। \"আমি পারব\" চাপুন — গ্রাহক আপনার profile দেখে সরাসরি কল বা WhatsApp করবেন। মাঝে কোনো দালাল নেই, কোনো কমিশন নেই।",
      image: "/images/for/mistri.jpg",
      primary: { label: "মিস্ত্রি হিসেবে যোগ দিন", href: "/mistri/join" },
      secondary: { label: "দাম দেখুন", href: "/pricing?for=mistri" },
      ticks: [`${toBanglaNumber(trialDays)} দিন সব সুবিধা ফ্রি`, "কোনো কমিশন নেই", "বাংলায় সহজ"],
    },
    problems: [
      { before: "কাজ পেতে দোকানে বসে থাকতে হয়, বা চেনা মানুষের ফোনের অপেক্ষা।", after: "কাছের নতুন কাজের খবর Grihox এ চলে আসে, খুঁজতে হয় না।" },
      { before: "মাঝের লোক কাজ এনে দিয়ে টাকার ভাগ নিয়ে নেয়।", after: "গ্রাহক সরাসরি আপনাকে কল করেন। পুরো টাকা আপনার।" },
      { before: "নতুন এলাকায় কেউ আপনার কাজের মান জানে না।", after: "কাজের ছবি আর আসল গ্রাহকের রেটিং দেখে মানুষ আপনাকে বাছে।" },
      { before: "কোন মাসে কত কাজ এলো, কোন কাজের চাহিদা বেশি — কিছুই জানা যায় না।", after: "নিজের হিসাবের পাতায় সব দেখতে পান — কত কাজ, কত যোগাযোগ, কোন দিনে চাহিদা বেশি।" },
    ],
    features: [
      { icon: BellRing, title: "কাছের কাজের খবর", text: "আপনার এলাকায় নতুন কাজের পোস্ট এলেই Grihox এ নোটিশ। কত দূরে, কবে — সব লেখা থাকে।" },
      { icon: Hand, title: "\"আমি পারব\"", text: "এক চাপে জানিয়ে দিন আপনি পারবেন, সাথে নিজের কাজের ছবি আর ভিজিট চার্জ।" },
      { icon: PhoneCall, title: "সরাসরি কল ও WhatsApp", text: "Pro তে গ্রাহক আপনার নম্বরে সরাসরি কল বা WhatsApp করেন, Free তে \"অনুরোধ\" পাঠান। কোনো কমিশন নেই।" },
      { icon: MapPin, title: "নিজের সেবার এলাকা", text: "সর্বোচ্চ ৫টা এলাকা বাছুন, কতদূর পর্যন্ত যাবেন তাও ঠিক করুন।" },
      { icon: Camera, title: "কাজের ছবি", text: "নিজের করা কাজের ছবি, ছোট লেখা আর কাজের ধরনসহ — গ্রাহক দেখে ভরসা পান।" },
      { icon: Star, title: "রেটিং ও রিভিউ", text: "যাঁরা সত্যিই যোগাযোগ করেছেন, শুধু তাঁরাই রেটিং দিতে পারেন। তাই রেটিং খাঁটি।" },
      { icon: BadgeCheck, title: "✓ যাচাই চিহ্ন", text: "NID আর প্রশিক্ষণ বা লাইসেন্সের কাগজ দিলে যাচাই হয়ে ✓ চিহ্ন পান।" },
      { icon: Zap, title: "খোঁজায় আগে", text: "ভালো রেটিং, দ্রুত সাড়া আর পূর্ণ profile থাকলে খোঁজার তালিকায় আগে থাকেন।" },
      { icon: Clock, title: "\"এখন ব্যস্ত\"", text: "ব্যস্ত থাকলে এক চাপে জানিয়ে দিন — গ্রাহক দেখবেন আপনি এখন ব্যস্ত।" },
      { icon: BarChart3, title: "নিজের হিসাব", text: "কত সাড়া দিলেন, কত গ্রাহক যোগাযোগ করলেন, কত কাজ পেলেন — মাস ধরে।" },
      { icon: QrCode, title: "শেয়ার ও QR", text: "নিজের profile এর link আর QR — দোকানে লাগান বা WhatsApp এ পাঠান।" },
      { icon: Wrench, title: "সব ধরনের কাজ", text: "ইলেকট্রিক, প্লাম্বিং, রং, AC, কাঠ, টাইলস, CCTV সহ অনেক কাজ — না থাকলে নিজেই যোগ করুন।" },
    ],
    showcase: {
      eyebrow: "এভাবে কাজ আসে",
      title: "কাজের খবর থেকে গ্রাহকের কল — এক মিনিটে",
      text: "কাছের কেউ পোস্ট দেন, আপনি খবর পান, \"আমি পারব\" চাপেন, আর গ্রাহক আপনাকে সরাসরি কল করেন।",
      points: ["কত দূরে আর কবে লাগবে, সব আগে থেকে জানা", "নিজের কাজের ছবি দেখিয়ে সাড়া দিন", "কাজ শেষে গ্রাহক রেটিং দেন — পরের কাজ পাওয়া সহজ হয়"],
      visual: <JobMock />,
    },
    steps: [
      { title: "Profile খুলুন", text: "নাম, ফোন, কোন কাজ করেন আর কোন এলাকায় যান — এটুকু দিলেই হবে।" },
      { title: "কাজের ছবি দিন", text: "আগে করা কাজের কয়েকটা ছবি দিন। গ্রাহক এগুলো দেখেই ভরসা করেন।" },
      { title: "কাজের খবর পান", text: "কাছে নতুন কাজ এলেই খবর আসবে। \"আমি পারব\" চাপুন, গ্রাহক কল করবেন।" },
    ],
    pricing: {
      title: "ফ্রি তে শুরু করুন",
      text: "নতুন account এ সব সুবিধা ফ্রি। পরে চাইলে Pro নিন — কাজ বাড়লে।",
      href: "/pricing?for=mistri",
      plans: [
        { name: "Trial", price: `${toBanglaNumber(trialDays)} দিন`, per: "ফ্রি", points: ["Pro এর সব সুবিধা", "সীমাহীন \"আমি পারব\"", "একজন একবারই পান"] },
        { name: "Free", price: "৳০", per: "সবসময়", points: ["মাসে ৩টা \"আমি পারব\"", "৩টা কাজের ছবি দেখায়", "খোঁজায় থাকবেন, গ্রাহক অনুরোধ পাঠান"] },
        { name: "Pro", badge: "সবচেয়ে জনপ্রিয়", featured: true, price: taka(pro["1"]), per: "/মাস", points: ["সীমাহীন \"আমি পারব\"", "সরাসরি Call ও WhatsApp", "৮টা কাজের ছবি, নোটিশ সাথে সাথে", "খোঁজায় আগে, ✓ Pro চিহ্ন", `১২ মাস ${taka(pro["12"])}`] },
      ],
    },
    faq: [
      ["Grihox কি কাজের টাকা থেকে ভাগ নেয়?", "না, একটা টাকাও না। গ্রাহক সরাসরি আপনাকে টাকা দেন। শুধু Pro package নিতে চাইলে মাসে একটা ছোট দাম।"],
      ["কাজের খবর কীভাবে আসবে?", "আপনার বাছা এলাকায় কেউ কাজের পোস্ট দিলে Grihox এ নোটিশ আসে। কত দূরে আর কবে লাগবে, সব লেখা থাকে।"],
      ["রেটিং কারা দিতে পারেন?", "শুধু যাঁরা আপনাকে সত্যিই কল বা WhatsApp করেছেন। একজন একবারই দিতে পারেন, তাই ভুয়া রেটিং দেওয়া যায় না।"],
      ["✓ যাচাই চিহ্ন কীভাবে পাব?", "NID আর প্রশিক্ষণের সনদ, লাইসেন্স বা ট্রেড লাইসেন্সের মতো একটা কাগজ জমা দিন। Grihox দেখে ✓ চিহ্ন দেয়।"],
      ["Trial শেষ হলে কী হবে?", "Free তে চলে যাবেন। খোঁজায় থাকবেন, তবে নম্বর লুকানো থাকবে — গ্রাহক অনুরোধ পাঠাবেন। মাসে ৩টা \"আমি পারব\" দিতে পারবেন। কোনো তথ্য মুছবে না।"],
    ],
    cta: {
      image: "/images/home/bg-cta.jpg",
      title: "আজই যোগ দিন, কাছের কাজ পান",
      text: `${toBanglaNumber(trialDays)} দিন সব সুবিধা ফ্রি। কোনো কমিশন নেই।`,
      button: "ফ্রি তে যোগ দিন",
    },
  };

  return <WhyJoinPage page={page} />;
}
