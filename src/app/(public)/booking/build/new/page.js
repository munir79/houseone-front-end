import { FolderKanban, HardHat, PenLine, PhoneCall } from "lucide-react";
import BuildPostForm from "@/components/build/BuildPostForm";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { engineerPublicApi } from "@/lib/publicEngineer";

const STEPS = [
  { icon: PenLine, label: "প্রকল্প লিখুন" },
  { icon: FolderKanban, label: "আগ্রহীরা কাজ দেখাবেন" },
  { icon: PhoneCall, label: "পছন্দের জনের সাথে কথা" },
];

export const metadata = { title: "প্রকল্প পোস্ট করুন — বাড়ি বানানো ও সংস্কার · Grihox", alternates: { canonical: "/booking/build/new" } };

// প্রকল্প পোস্ট — বাড়ি বানানো, তলা বাড়ানো, সংস্কার, নকশা, Interior, যৌথ উদ্যোগ; দাম আলোচনায়
// ?to=প্রতিষ্ঠানের code — Free engineer কে "অনুরোধ পাঠান"; শুধু তিনি দেখেন, তাঁর কাজের ধরন থেকে
export default async function NewBuildPostPage({ searchParams }) {
  const params = await searchParams;
  const target = typeof params.to === "string" && /^[a-z0-9]{6}$/.test(params.to) ? await engineerPublicApi.fetchOne(params.to).catch(() => null) : null;
  const direct = target ? { code: target.code, name: target.name, types: target.typeKeys ?? [] } : null;
  return (
    <>
      <section className="relative isolate overflow-hidden bg-sidebar">
        <div className="absolute inset-0 -z-10 bg-linear-to-br from-sidebar via-sidebar to-primary/60" />
        <HardHat className="absolute -right-10 bottom-0 -z-10 h-72 w-72 text-sidebar-foreground/5 md:h-96 md:w-96" aria-hidden="true" />
        <div className="mx-auto flex max-w-4xl flex-col gap-4 px-4 pt-8 pb-20 md:pt-12 md:pb-24">
          <div className="max-w-xl">
            <p className="text-sm font-semibold text-sidebar-accent">ইঞ্জিনিয়ার ও নির্মাণ · বিনামূল্যে</p>
            <h1 className="mt-2 text-3xl leading-tight font-bold tracking-tight text-sidebar-foreground sm:text-4xl">{direct ? `${direct.name} কে প্রকল্প পাঠান` : "প্রকল্প পোস্ট করুন"}</h1>
            <p className="mt-2 text-sm text-sidebar-foreground/90 sm:text-base">{direct ? "কী বানাতে বা সংস্কার করতে চান লিখুন — শুধু তিনি দেখবেন। সাড়া দিলে আগের কাজ দেখে যোগাযোগ করতে পারবেন। ৬ ঘণ্টায় সাড়া না এলে আপনার জেলার ৩ জন Pro দেখাব।" : "কী বানাতে বা সংস্কার করতে চান লিখুন — মিলে যাওয়া ঠিকাদার, আর্কিটেক্ট, ইঞ্জিনিয়ার বা ডেভেলপার নিজের শেষ করা কাজ দেখিয়ে সাড়া দেবেন।"}</p>
          </div>
          <ol data-build-steps className="flex flex-wrap gap-2">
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
          <BuildPostForm direct={direct} />
        </div>
      </div>
    </>
  );
}
