import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Building2, CircleCheck, FolderKanban, HardHat, MessageSquareQuote, PenLine, Search, Star, UserRound, X } from "lucide-react";
import ProviderResults from "@/components/provider/ProviderResults";
import LinkButton from "@/components/ui/LinkButton";
import { cn } from "@/lib/cn";
import { DISTRICT_OPTIONS } from "@/lib/districts";
import { ENGINEER_TYPES, engineerTypeName } from "@/lib/engineerOptions";
import { engineerPublicApi } from "@/lib/publicEngineer";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

const headingOf = (params) => {
  const type = ENGINEER_TYPES.some(({ key }) => key === params.type) ? engineerTypeName(params.type) : "";
  const district = DISTRICT_OPTIONS.some(({ value }) => value === params.district) ? params.district : "";
  if (type && district) return `${district} এ ${type}`;
  if (type) return `${type} খুঁজুন`;
  if (district) return `${district} এ ইঞ্জিনিয়ার ও নির্মাণ`;
  return "বাড়ি বানাতে ঠিক মানুষ খুঁজুন";
};

export async function generateMetadata({ searchParams }) {
  const params = await searchParams;
  const title = `${headingOf(params)} · Grihox`;
  const description = "ডেভেলপার, ঠিকাদার, আর্কিটেক্ট, ইঞ্জিনিয়ার আর Interior — শেষ করা প্রকল্পের ছবি, খরচ আর যাচাই করা গ্রাহকের মতামত দেখে বাছুন।";
  return { title, description, alternates: { canonical: "/find-engineer" }, openGraph: { title, description, type: "website" } };
}

// filter — chip চাপলে চালু/বন্ধ (link এ), বাকি খোঁজা একই থাকে
const FILTERS = [
  { key: "verified", value: "1", label: "শুধু যাচাই করা", icon: BadgeCheck },
  { key: "kind", value: "company", label: "প্রতিষ্ঠান", icon: Building2 },
  { key: "kind", value: "individual", label: "একক", icon: UserRound },
  { key: "available", value: "1", label: "এখন কাজ নিচ্ছেন", icon: CircleCheck },
  { key: "rated", value: "1", label: "রেটিং আছে", icon: Star },
];
const FILTER_KEYS = ["verified", "kind", "available", "rated"];
// কিছু না পেলে — কোন শর্ত বাদ দিলে
const DROP_TEXT = { verified: "যাচাই করা ছাড়াও দেখুন", kind: "প্রতিষ্ঠান ও একক দুটোই দেখুন", available: "ব্যস্তদেরও দেখুন", rated: "রেটিং ছাড়াও দেখুন", q: "নাম ছাড়া খুঁজুন", district: "সারা দেশে দেখুন", type: "সব ধরনের কাজ দেখুন" };

const linkWith = (params, patch) => {
  const next = new URLSearchParams();
  Object.entries({ ...params, ...patch }).forEach(([key, value]) => {
    if (typeof value === "string" && value && key !== "cursor") next.set(key, value);
  });
  const text = next.toString();
  return `/find-engineer${text ? `?${text}` : ""}#results`;
};

// খোঁজার মাথায় — "ঢাকায় ঠিকাদার — ২৪ জন"
const resultTitleOf = (params, total) => {
  const type = ENGINEER_TYPES.some(({ key }) => key === params.type) ? engineerTypeName(params.type) : "ইঞ্জিনিয়ার ও নির্মাণ";
  const place = DISTRICT_OPTIONS.some(({ value }) => value === params.district) ? `${params.district} এ ` : "";
  return `${place}${type} — ${toBanglaNumber(total)} জন`;
};

const WHY = [
  { icon: FolderKanban, title: "শেষ করা প্রকল্প", text: "ছবি, ভিডিও, কী সমস্যা ছিল আর কীভাবে সামলেছেন" },
  { icon: MessageSquareQuote, title: "যাচাই করা মতামত", text: "গ্রাহক নিজে লিখেছেন — প্রতিষ্ঠান নয়" },
  { icon: BadgeCheck, title: "কাগজ যাচাই", text: "IEB, IAB, RAJUK বা ট্রেড লাইসেন্স দেখে ✓ চিহ্ন" },
];

// ইঞ্জিনিয়ার ও নির্মাণ খোঁজা — জেলা আর কাজের ধরন; Server এ তৈরি, Google পড়তে পারে
export default async function FindEngineerPage({ searchParams }) {
  const params = await searchParams;
  const query = engineerPublicApi.queryOf(params);
  const initial = await engineerPublicApi.fetchList(query).catch(() => null);
  // ধরন বদলালে বাকি খোঁজা (জেলা, নাম, filter) থাকে
  const typeLink = (key) => linkWith(params, { type: key || "" });
  const activeFilters = FILTER_KEYS.filter((key) => params[key]).length + (params.q ? 1 : 0);
  const searchLink = (drop) => linkWith(params, { [drop]: "" });

  return (
    <>
      <section data-engineer-hero className="relative isolate overflow-hidden bg-sidebar">
        {/* ছবি — public/images/find/find-engineer-towers.jpg একই নামে বদলালেই হয় */}
        <Image src="/images/find/find-engineer-towers.jpg" alt="" fill priority sizes="100vw" className="-z-20 object-cover object-[center_55%]" />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-sidebar/90 via-sidebar/65 to-sidebar/20" />
        <HardHat className="absolute -right-10 bottom-0 -z-10 h-72 w-72 text-sidebar-foreground/5 md:h-96 md:w-96" aria-hidden="true" />
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-10 md:px-6 md:py-14">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-sidebar-accent">ইঞ্জিনিয়ার ও নির্মাণ · কাজ দেখে বাছুন</p>
            <h1 className="mt-2 text-3xl leading-tight font-bold tracking-tight text-sidebar-foreground sm:text-4xl">{headingOf(params)}</h1>
            <p className="mt-2 text-sm text-sidebar-foreground/90 sm:text-base">ডেভেলপার, ঠিকাদার, আর্কিটেক্ট, ইঞ্জিনিয়ার আর Interior — শেষ করা প্রকল্প আর গ্রাহকের মতামত দেখে সরাসরি ফোন করুন।</p>
          </div>

          {/* দুই পথ — প্রকল্প লিখে সাড়া নেওয়া, বা নিজে খুঁজে ফোন */}
          <div data-engineer-paths className="grid gap-3 sm:grid-cols-2 lg:max-w-3xl">
            <Link href="/booking/build/new" data-build-path className="flex items-start gap-3 rounded-2xl border border-sidebar-foreground/20 bg-sidebar-foreground/10 p-4 backdrop-blur-md hover:bg-sidebar-foreground/20">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sidebar-accent/20 text-sidebar-accent">
                <PenLine className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block font-semibold text-sidebar-foreground">প্রকল্প পোস্ট করুন →</span>
                <span className="block text-sm text-sidebar-foreground/85">কী বানাবেন লিখুন — মিলে যাওয়া মানুষেরা আগের কাজ দেখিয়ে সাড়া দেবেন।</span>
              </span>
            </Link>
            <a href="#find" className="flex items-start gap-3 rounded-2xl border border-sidebar-accent/50 bg-sidebar-accent/15 p-4 backdrop-blur-md hover:bg-sidebar-accent/25">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sidebar-accent text-sidebar">
                <Search className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block font-semibold text-sidebar-foreground">সরাসরি খুঁজুন</span>
                <span className="block text-sm text-sidebar-foreground/85">প্রকল্প আর মতামত দেখে নিজে ফোন করুন।</span>
              </span>
            </a>
          </div>

          {/* JS ছাড়াই চলে — বাছাই করে খুঁজুন চাপলে link বদলায় */}
          <form id="find" data-engineer-search action="/find-engineer#results" className="grid scroll-mt-20 gap-3 rounded-2xl border border-sidebar-foreground/20 bg-sidebar-foreground/10 p-3 backdrop-blur-md sm:grid-cols-[1fr_1fr_auto] sm:p-4">
            {/* নাম — যেকোনো অংশ */}
            <label className="flex flex-col gap-1.5 text-sm font-medium text-sidebar-foreground sm:col-span-3">
              নাম বা প্রতিষ্ঠান
              <span className="flex min-h-11 items-center gap-2 rounded-xl border border-border bg-surface px-3">
                <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                <input type="search" name="q" defaultValue={params.q ?? ""} maxLength={40} placeholder="যেমন: Lake View Builders" data-engineer-q className="min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted" />
              </span>
            </label>
            {/* চালু filter খোঁজা চাপলেও থাকে */}
            {FILTER_KEYS.filter((key) => params[key]).map((key) => (
              <input key={key} type="hidden" name={key} value={params[key]} />
            ))}
            <label className="flex flex-col gap-1.5 text-sm font-medium text-sidebar-foreground">
              কী কাজ
              <select name="type" defaultValue={params.type ?? ""} className="min-h-11 rounded-xl border border-border bg-surface px-3 text-foreground">
                <option value="">সব ধরন</option>
                {ENGINEER_TYPES.map(({ key, name }) => (
                  <option key={key} value={key}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium text-sidebar-foreground">
              কোন জেলায়
              <select name="district" defaultValue={params.district ?? ""} className="min-h-11 rounded-xl border border-border bg-surface px-3 text-foreground">
                <option value="">সব জেলা</option>
                {DISTRICT_OPTIONS.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className="inline-flex min-h-11 items-center justify-center gap-2 self-end rounded-xl bg-sidebar-accent px-5 font-semibold text-sidebar hover:opacity-90">
              <Search className="h-4 w-4" aria-hidden="true" />
              খুঁজুন
            </button>
          </form>

          <nav aria-label="কাজের ধরন" className="flex flex-wrap gap-2">
            {[{ key: "", name: "সব" }, ...ENGINEER_TYPES].map(({ key, name }) => (
              <Link key={key || "all"} href={typeLink(key)} data-type-chip={key || "all"} className={cn("rounded-full border px-3 py-1.5 text-sm font-medium backdrop-blur-md", (params.type ?? "") === key ? "border-sidebar-accent bg-sidebar-accent text-sidebar" : "border-sidebar-foreground/25 bg-sidebar-foreground/10 text-sidebar-foreground hover:bg-sidebar-foreground/20")}>
                {name}
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 md:px-6 md:py-8">
        <div id="results" className="flex scroll-mt-20 flex-col gap-4">
          {/* filter — chip; চালু থাকলে সংখ্যা আর "সব মুছুন" */}
          <div data-engineer-filters className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
            {FILTERS.map(({ key, value, label, icon: Icon }) => {
              const isOn = params[key] === value;
              return (
                <Link key={`${key}-${value}`} href={linkWith(params, { [key]: isOn ? "" : value })} data-filter-chip={`${key}-${value}`} aria-pressed={isOn} className={cn("inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-semibold transition-colors", isOn ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface text-foreground hover:border-primary")}>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {label}
                </Link>
              );
            })}
            {activeFilters > 0 && (
              <Link href={linkWith(params, { verified: "", kind: "", available: "", rated: "", q: "" })} data-filter-clear className="inline-flex min-h-10 shrink-0 items-center gap-1 rounded-full px-3 text-sm font-semibold text-primary hover:bg-primary-soft">
                <X className="h-4 w-4" aria-hidden="true" />
                সব মুছুন ({toBanglaNumber(activeFilters)})
              </Link>
            )}
          </div>
          {initial && typeof initial.total === "number" && (
            <h2 data-results-total className="text-lg font-bold">
              {resultTitleOf(params, initial.total)}
              {params.q && <span className="ml-2 text-sm font-normal text-muted">&ldquo;{params.q}&rdquo; নামে</span>}
            </h2>
          )}
          {initial ? (
            <ProviderResults
              key={query}
              kind="engineer"
              initial={initial}
              query={query}
              isNearby={false}
              emptyAction={
                <div data-engineer-empty className="flex flex-col items-center gap-3">
                  {initial.suggestions?.length > 0 && (
                    <div className="flex flex-wrap justify-center gap-2">
                      {initial.suggestions.map(({ drop, count }) => (
                        <Link key={drop} href={searchLink(drop)} data-suggestion={drop} className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-primary/30 bg-primary-soft px-3.5 text-sm font-semibold text-primary hover:border-primary">
                          {DROP_TEXT[drop]} — {toBanglaNumber(count)} জন
                        </Link>
                      ))}
                    </div>
                  )}
                  <Link href="/booking/build/new" data-empty-post className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">
                    <PenLine className="h-4 w-4" aria-hidden="true" />
                    আপনার প্রকল্প পোস্ট করুন
                  </Link>
                  <p className="max-w-sm text-xs text-muted">পোস্ট করলে মিলে যাওয়া ইঞ্জিনিয়ার আর প্রতিষ্ঠান সাথে সাথে খবর পান আর আগের কাজ দেখিয়ে সাড়া দেন।</p>
                </div>
              }
            />
          ) : (
            <div className="rounded-2xl border border-border bg-surface px-4 py-10 text-center">
              <p className="font-semibold">খোঁজা যায়নি</p>
              <p className="mt-1 text-sm text-muted">একটু পরে আবার চেষ্টা করুন।</p>
            </div>
          )}
        </div>

        <ul data-engineer-why className="grid gap-3 rounded-3xl border border-border bg-surface p-5 sm:grid-cols-3">
          {WHY.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{title}</span>
                <span className="block text-xs text-muted">{text}</span>
              </span>
            </li>
          ))}
        </ul>

        <div className="flex flex-col items-center gap-2 rounded-2xl border border-border bg-surface px-4 py-6 text-center">
          <p className="font-semibold">আপনি কি ডেভেলপার, ঠিকাদার, আর্কিটেক্ট, ইঞ্জিনিয়ার বা Interior?</p>
          <p className="text-sm text-muted">একক বা প্রতিষ্ঠান — প্রোফাইল খুলে শেষ করা কাজ দেখান। চালুর উপহার: ২০টা প্রকল্প বিনামূল্যে।</p>
          <LinkButton href="/engineer/join" variant="outline" size="sm" className="mt-1">
            <HardHat className="h-4 w-4" aria-hidden="true" />
            যোগ দিন
          </LinkButton>
        </div>
      </div>
    </>
  );
}
