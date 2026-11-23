import { Suspense } from "react";
import { Wrench } from "lucide-react";
import MistriResults from "@/components/mistri/MistriResults";
import MistriSearch from "@/components/mistri/MistriSearch";
import LinkButton from "@/components/ui/LinkButton";
import { fetchMistris, fetchWorkTypes, mistriQuery } from "@/lib/publicMistri";

const headingOf = (params, workTypes) => {
  const work = workTypes.find(({ _id }) => _id === params.work)?.name;
  const where = typeof params.place === "string" && params.place.trim() ? params.place.trim().slice(0, 60) : "";
  if (work && where) return `${where}-এ ${work}`;
  if (work) return `কাছের ${work}`;
  return where ? `${where}-এ মিস্ত্রি` : "কাছের মিস্ত্রি খুঁজুন";
};

export async function generateMetadata({ searchParams }) {
  const params = await searchParams;
  const workTypes = await fetchWorkTypes().catch(() => []);
  const title = `${headingOf(params, workTypes)} · HouseOne`;
  const description = "ইলেকট্রিশিয়ান, প্লাম্বার, গ্যাস, AC, রং মিস্ত্রিসহ কাছের মিস্ত্রির সাথে সরাসরি কল বা WhatsApp — বিনামূল্যে।";
  return { title, description, alternates: { canonical: "/find-mistri" }, openGraph: { title, description, type: "website" } };
}

// মিস্ত্রি খুঁজুন — login ছাড়া, সবার জন্য; Server এ তৈরি, তাই দ্রুত খোলে ও Google পড়তে পারে
export default async function FindMistriPage({ searchParams }) {
  const params = await searchParams;
  const query = mistriQuery(params);
  const workTypes = await fetchWorkTypes().catch(() => []);
  const hasPlace = Boolean(params.lat && params.lng);
  const initial = hasPlace ? await fetchMistris(query).catch(() => null) : null;

  return (
    <>
      <section className="bg-sidebar">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-8 md:px-6 md:py-12">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-sidebar-accent">মিস্ত্রি খুঁজুন · বিনামূল্যে</p>
            <h1 className="mt-2 text-3xl leading-tight font-bold tracking-tight text-sidebar-foreground sm:text-4xl">{headingOf(params, workTypes)}</h1>
            <p className="mt-2 text-sm text-sidebar-foreground/90 sm:text-base">কাছের মিস্ত্রির সাথে সরাসরি কল বা WhatsApp — মাঝখানে কোনো টাকা নেই।</p>
          </div>
          <Suspense>
            <MistriSearch key={query} workTypes={workTypes} />
          </Suspense>
        </div>
      </section>

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 md:px-6 md:py-8">
        {!hasPlace ? (
          <div data-services-start className="rounded-2xl border border-border bg-surface px-4 py-10 text-center">
            <p className="font-semibold">আগে এলাকা বাছুন</p>
            <p className="mt-1 text-sm text-muted">উপরে কী কাজ আর কোথায় দিয়ে &quot;খুঁজুন&quot; চাপুন — কাছের মিস্ত্রিরা আগে আসবেন।</p>
          </div>
        ) : initial ? (
          <MistriResults key={query} initial={initial} query={query} />
        ) : (
          <div className="rounded-2xl border border-border bg-surface px-4 py-10 text-center">
            <p className="font-semibold">খোঁজা যায়নি</p>
            <p className="mt-1 text-sm text-muted">একটু পরে আবার চেষ্টা করুন।</p>
          </div>
        )}

        <div className="flex flex-col items-center gap-2 rounded-2xl border border-border bg-surface px-4 py-6 text-center">
          <p className="font-semibold">আপনি কি মিস্ত্রি?</p>
          <p className="text-sm text-muted">বিনামূল্যে প্রোফাইল খুলুন — কাছের বাড়িওয়ালা আর ভাড়াটিয়া আপনাকে সরাসরি ফোন করবেন।</p>
          <LinkButton href="/mistri/join" variant="outline" size="sm" className="mt-1">
            <Wrench className="h-4 w-4" aria-hidden="true" />
            মিস্ত্রি হিসেবে যোগ দিন
          </LinkButton>
        </div>
      </div>
    </>
  );
}
