import { BadgeCheck, BarChart3, BellRing, Building2, CalendarDays, Gavel, MapPin, MessageCircle, PhoneCall, Route, Star, Truck } from "lucide-react";
import WhyJoinPage from "@/components/forPage/WhyJoinPage";
import { readJson } from "@/lib/publicProvider";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { PUBLIC_BILLING_PLANS } from "@/utils/url";

export const metadata = {
  title: "পিকআপ ও ট্রাক মালিকদের জন্য Grihox — কাছের ভাড়া, নিজের দামে বিড",
  description: "বাসা বদল, মালামাল আর অফিস শিফটের অনুরোধ কাছ থেকে পান। নিজের দামে বিড দিন, গ্রাহক সরাসরি যোগাযোগ করবেন। একটা গাড়ি বা পুরো বহর — কোনো কমিশন নেই।",
  alternates: { canonical: "/for/vehicle-owners" },
};

const LABELS = {
  joinTip: "কেন যোগ দেবেন?",
  withGrihox: "Grihox এ:",
  problemsEyebrow: "এই সমস্যাগুলো চেনা লাগে?",
  problemsTitle: "গাড়ি আছে, কিন্তু প্রতিদিন ভাড়া নেই",
  featuresEyebrow: "গাড়ির মালিকদের জন্য বানানো",
  featuresTitle: "ভাড়া খোঁজা থেকে বুকিং — সব এক জায়গায়",
  featuresText: "পিকআপ, কাভার্ড ভ্যান, ছোট বা বড় ট্রাক — একটা গাড়ি হোক বা কোম্পানির পুরো বহর।",
  stepsEyebrow: "শুরু করুন",
  stepsTitle: "আজই প্রথম বিড দিন",
  pricingEyebrow: "দাম",
  fullPricing: "সব দাম দেখুন",
  faqTitle: "গাড়ির মালিকরা যা জানতে চান",
};

const taka = (amount) => `৳${toBanglaNumber(Number(amount).toLocaleString("en-IN"))}`;

// নতুন ভাড়ার অনুরোধ আর বিডের ছোট নমুনা — ছবি নয়
const BidMock = () => (
  <div aria-hidden="true" data-vehicle-mock className="mx-auto w-full max-w-sm rounded-[2rem] bg-linear-to-br from-sidebar to-sidebar-end p-3 shadow-2xl">
    <div className="rounded-[1.6rem] bg-background p-4">
      <p className="flex items-center gap-1.5 text-xs font-semibold text-primary">
        <BellRing className="h-4 w-4" />
        নতুন অনুরোধ · ৫ মিনিট আগে
      </p>
      <div className="mt-3 rounded-2xl bg-surface p-4 shadow-card">
        <p className="text-base font-bold">বাসা বদল · ২ রুমের মালামাল</p>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
          <Route className="h-4 w-4" />
          মিরপুর ১০ → উত্তরা সেক্টর ৭
        </p>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
          <CalendarDays className="h-4 w-4" />
          শুক্রবার সকাল · কাভার্ড ভ্যান
        </p>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
          {[
            ["ভাড়া", "৳৩,৫০০"],
            ["লেবার", "৳১,২০০"],
            ["মোট", "৳৪,৭০০"],
          ].map(([label, value]) => (
            <div key={label} className="rounded-lg bg-primary-soft px-2 py-1.5">
              <p className="text-muted">{label}</p>
              <p className="font-bold text-primary">{value}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground">
          <Gavel className="h-4 w-4" />
          বিড পাঠান
        </p>
      </div>
      <p className="mt-3 flex items-center justify-between rounded-2xl bg-surface p-3 text-sm font-semibold shadow-card">
        <span className="flex items-center gap-2">
          <PhoneCall className="h-4 w-4 text-primary" />
          গ্রাহক আপনাকে বেছেছেন
        </span>
        <span className="rounded-full bg-success-soft px-2 py-0.5 text-xs font-bold text-success-foreground">বুকিং</span>
      </p>
    </div>
  </div>
);

// পিকআপ ও ট্রাক মালিকদের জন্য কেন Grihox — বাংলায়; দাম backend থেকে
export default async function ForVehicleOwnersPage() {
  const plans = await readJson(await fetch(PUBLIC_BILLING_PLANS, { next: { revalidate: 300 } })).catch(() => null);
  const vehicle = plans?.products?.vehicle;
  const pro = vehicle?.plans?.pro?.price ?? { 1: 299, 12: 2990 };
  const business = vehicle?.plans?.business?.price ?? { 1: 699, 12: 6990 };
  const trialDays = vehicle?.trialDays ?? 30;

  const page = {
    key: "vehicle-owners",
    labels: LABELS,
    hero: {
      icon: Truck,
      eyebrow: "পিকআপ ও ট্রাক মালিকদের জন্য",
      title: "কাছের ভাড়া পান, নিজের দামে বিড দিন",
      text: "বাসা বদল, মালামাল আর অফিস শিফটের অনুরোধ আপনার এলাকা থেকে আসে। নিজের হিসাবে দাম দিন — গ্রাহক বাছলে সরাসরি যোগাযোগ। মাঝে কোনো দালাল নেই, কোনো কমিশন নেই।",
      image: "/images/for/vehicle-owners.jpg",
      primary: { label: "গাড়ির মালিক হিসেবে যোগ দিন", href: "/vehicle/join" },
      secondary: { label: "দাম দেখুন", href: "/pricing?for=vehicle" },
      ticks: [`${toBanglaNumber(trialDays)} দিন সব সুবিধা ফ্রি`, "কোনো কমিশন নেই", "একটা গাড়ি বা পুরো বহর"],
    },
    problems: [
      { before: "স্ট্যান্ডে দাঁড়িয়ে ভাড়ার অপেক্ষা, অনেক দিন খালি যায়।", after: "কাছের নতুন ভাড়ার অনুরোধ নিজে থেকেই চলে আসে।" },
      { before: "মাঝের লোক ভাড়া এনে দিয়ে কমিশন কেটে রাখে।", after: "গ্রাহক সরাসরি আপনার সাথে কথা বলেন। পুরো ভাড়া আপনার।" },
      { before: "দাম নিয়ে দরাদরিতে সময় নষ্ট, শেষে লোকসান।", after: "ভাড়া, লেবার, প্যাকিং আলাদা করে নিজের দামে বিড দিন। অন্যের দাম কেউ দেখে না।" },
      { before: "কোন গাড়ি কোন দিন কোথায় — খাতায় লিখে গুলিয়ে যায়।", after: "বুকিংয়ের তালিকা দিন ধরে, কোন গাড়ি আর চালক কোন কাজে — সব এক পাতায়।" },
    ],
    features: [
      { icon: BellRing, title: "কাছের অনুরোধ", text: "আপনার সেবার এলাকায় নতুন ভাড়ার অনুরোধ এলেই Grihox এ নোটিশ।" },
      { icon: Gavel, title: "নিজের দামে বিড", text: "ভাড়া, লেবার, প্যাকিং আর অন্য খরচ আলাদা লিখে বিড দিন। আপনার দাম শুধু গ্রাহক দেখেন।" },
      { icon: Star, title: "ন্যায্য বাছাই", text: "সবচেয়ে কম দাম নয় — রেটিং, দ্রুত সাড়া আর যাচাই দেখে গ্রাহক ভালো গাড়ি বাছেন।" },
      { icon: PhoneCall, title: "সরাসরি যোগাযোগ", text: "Pro তে গ্রাহক খোঁজা থেকেই সরাসরি কল বা WhatsApp করেন, Free তে \"অনুরোধ\" পাঠান।" },
      { icon: Truck, title: "গাড়ির বহর", text: "প্রতিটা গাড়ির ছবি, ধরন আর রুট। মেরামতে থাকলে \"এখন বন্ধ\" করে দিন।" },
      { icon: CalendarDays, title: "বুকিং দিন ধরে", text: "৭ দিনের তালিকা, কোন গাড়ি কোন কাজে — একই সময়ে এক গাড়ি দুই জায়গায় বসে না।" },
      { icon: MessageCircle, title: "চালককে WhatsApp", text: "এক চাপে চালককে কাজের ঠিকানা, সময় আর গ্রাহকের তথ্য পাঠান।" },
      { icon: MapPin, title: "জেলা আর দূরত্ব", text: "কোন জেলায় কাজ করেন আর কত কিমি পর্যন্ত যাবেন — নিজে ঠিক করুন।" },
      { icon: BadgeCheck, title: "✓ যাচাই চিহ্ন", text: "NID আর ড্রাইভিং লাইসেন্স, রেজিস্ট্রেশন বা ফিটনেসের কাগজ দিলে ✓ চিহ্ন পান।" },
      { icon: BarChart3, title: "নিজের হিসাব", text: "কত বিড, কত কাজ পেলেন, কোন গাড়িতে কত আয়, কোন দিনে চাহিদা বেশি।" },
      { icon: Building2, title: "কোম্পানির জন্য", text: "ম্যানেজার, চালকের link আর একাধিক গ্যারেজ — Business package এ।" },
      { icon: Star, title: "রেটিং ও শেয়ার", text: "আসল গ্রাহকের রেটিং, নিজের profile এর link আর QR।" },
    ],
    showcase: {
      eyebrow: "এভাবে ভাড়া আসে",
      title: "অনুরোধ থেকে বুকিং — কয়েক মিনিটে",
      text: "কাছের কেউ ভাড়ার অনুরোধ দেন, আপনি নিজের দামে বিড দেন, গ্রাহক আপনাকে বাছলেই বুকিং।",
      points: ["কোথা থেকে কোথায়, কবে আর কোন গাড়ি — সব আগে থেকে জানা", "ভাড়া, লেবার আর প্যাকিং আলাদা করে দাম", "বাছলেই বুকিং আর চালককে WhatsApp"],
      visual: <BidMock />,
    },
    steps: [
      { title: "Profile খুলুন", text: "নাম, ফোন, কোন জেলায় কাজ করেন আর কতদূর যান — এটুকু দিলেই হবে।" },
      { title: "গাড়ি যোগ করুন", text: "গাড়ির ধরন, ছবি আর রুট দিন। একাধিক গাড়ি থাকলে সবগুলো।" },
      { title: "বিড দিন, ভাড়া পান", text: "কাছের অনুরোধে নিজের দামে বিড দিন। গ্রাহক বাছলে বুকিং হয়ে যাবে।" },
    ],
    pricing: {
      title: "ফ্রি তে শুরু করুন",
      text: "নতুন account এ সব সুবিধা ফ্রি। নিজের গাড়ির জন্য Pro, কোম্পানির জন্য Business।",
      href: "/pricing?for=vehicle",
      plans: [
        { name: "Trial", price: `${toBanglaNumber(trialDays)} দিন`, per: "ফ্রি", points: ["Pro এর সব সুবিধা", "একজন একবারই পান"] },
        { name: "Free", price: "৳০", per: "সবসময়", points: ["১টা গাড়ি কাজ পায়", "মাসে ৩টা নতুন বিড", "খোঁজায় থাকবেন, গ্রাহক অনুরোধ পাঠান"] },
        { name: "Pro", badge: "সবচেয়ে জনপ্রিয়", featured: true, price: taka(pro["1"]), per: "/মাস", points: ["সীমাহীন গাড়ি আর বিড", "সরাসরি Call ও WhatsApp", "নোটিশ সাথে সাথে, খোঁজায় আগে", `১২ মাস ${taka(pro["12"])}`] },
        { name: "Business", price: taka(business["1"]), per: "/মাস", points: ["কোম্পানির জন্য, Pro এর সব", "ম্যানেজার আর চালকের link", "২০টা গ্যারেজ, যাচাই করা কোম্পানি চিহ্ন"] },
      ],
    },
    faq: [
      ["Grihox কি ভাড়া থেকে কমিশন নেয়?", "না। গ্রাহক সরাসরি আপনাকে ভাড়া দেন। শুধু Pro বা Business package নিতে চাইলে মাসে একটা দাম।"],
      ["অন্য গাড়ির মালিক কি আমার দাম দেখতে পান?", "না। আপনার বিড শুধু সেই গ্রাহক দেখেন। অন্য কেউ কারও দাম দেখে না।"],
      ["সবচেয়ে কম দাম দিলেই কি কাজ পাব?", "না। গ্রাহক রেটিং, দ্রুত সাড়া, যাচাই আর গাড়ির মিল দেখে বাছেন। ভালো সেবা দিলে পরের কাজ পাওয়া সহজ হয়।"],
      ["আমার অনেক গাড়ি আর চালক আছে, চলবে?", "হ্যাঁ। সব গাড়ি যোগ করুন, প্রতিটা বুকিংয়ে গাড়ি আর চালক বসান। কোম্পানি হলে Business package এ ম্যানেজার আর একাধিক গ্যারেজ পাবেন।"],
      ["Trial শেষ হলে কী হবে?", "Free তে চলে যাবেন। ১টা গাড়ি কাজ পাবে, মাসে ৩টা নতুন বিড দিতে পারবেন, নম্বর লুকানো থাকবে — গ্রাহক অনুরোধ পাঠাবেন। কোনো তথ্য মুছবে না।"],
    ],
    cta: {
      image: "/images/home/bg-cta.jpg",
      title: "আজই যোগ দিন, কাছের ভাড়া পান",
      text: `${toBanglaNumber(trialDays)} দিন সব সুবিধা ফ্রি। কোনো কমিশন নেই।`,
      button: "ফ্রি তে যোগ দিন",
    },
  };

  return <WhyJoinPage page={page} />;
}
