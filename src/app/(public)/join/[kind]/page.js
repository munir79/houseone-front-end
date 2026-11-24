import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import WaitlistForm from "@/components/public/WaitlistForm";

// চালু হয়ে যাওয়া portal — পুরনো link নতুন যোগ দেওয়ার পাতায়
const LIVE = { vehicle: "/vehicle/join", engineer: "/engineer/join" };

const KINDS = {
  engineer: {
    title: "ইঞ্জিনিয়ার ও নির্মাণ — আগাম নাম লেখান",
    intro: "ডেভেলপার, ঠিকাদার, আর্কিটেক্ট, ইঞ্জিনিয়ার বা interior design — portal চালু হলেই ইমেইলে জানাব। প্রথম মাস বিনামূল্যে।",
    find: "/find-engineer",
  },
};

export async function generateMetadata({ params }) {
  const { kind } = await params;
  return { title: KINDS[kind] ? `${KINDS[kind].title} · Grihox` : "Grihox", robots: { index: false } };
}

// যে portal এখনো চালু হয়নি — সেবাদাতার আগাম নাম লেখানো
export default async function JoinWaitlistPage({ params }) {
  const { kind } = await params;
  // portal চালু — আগাম নামের বদলে সরাসরি account
  if (LIVE[kind]) permanentRedirect(LIVE[kind]);
  const page = KINDS[kind];
  if (!page) notFound();

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5 px-4 py-6 md:px-6 md:py-10">
      <Link href="/register" className="flex w-fit items-center gap-1 text-sm font-semibold text-primary hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        অন্য ধরনের account
      </Link>
      <div>
        <h1 className="text-2xl font-bold">{page.title}</h1>
        <p className="mt-1 text-sm text-muted">{page.intro}</p>
      </div>
      <div className="rounded-2xl border border-border bg-surface p-4 shadow-card md:p-6">
        <WaitlistForm kind={kind} />
      </div>
      <p className="text-center text-sm text-muted">
        কী আসছে দেখুন:{" "}
        <Link href={page.find} className="font-semibold text-primary hover:underline">
          খোঁজার পাতা
        </Link>
      </p>
    </div>
  );
}
