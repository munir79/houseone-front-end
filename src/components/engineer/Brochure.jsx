"use client";

import { forwardRef, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { BadgeCheck, Building2, Download, FileText, Globe, Lock, MapPin, MessageCircle, Phone, Star, Users } from "lucide-react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { BROCHURE_PLANS, PROJECT_KINDS, costText, engineerPath, projectKindEn } from "@/lib/engineerOptions";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { A4_PX, downloadPagesPdf } from "@/lib/pdf";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useGetEngineerBrochureQuery, useGetMyEngineerProfileQuery } from "@/redux/features/engineer/engineerApi";

const MAX_BEST = 3;
const MAX_MORE = 6;
// কাগজের রং — অন্ধকার theme এও PDF একই থাকে
const INK = "#0b1c17";
const GREEN = "#06231c";
const GREEN_2 = "#0c3a2c";
const ACCENT = "#5ee9a0";
const DOC_NAMES = { ieb: { bn: "IEB সদস্য", en: "IEB member" }, iab: { bn: "IAB সদস্য", en: "IAB member" }, rajuk: { bn: "RAJUK তালিকাভুক্ত", en: "RAJUK enlisted" }, tradeLicense: { bn: "ট্রেড লাইসেন্স", en: "Trade licence" } };

const TEXT = {
  en: {
    companyProfile: "Company profile",
    projects: "Projects",
    years: "Years",
    team: "Team",
    rating: "Rating",
    newRating: "New",
    verified: "Verified by Grihox",
    about: "About us",
    office: "Office",
    areas: "Where we work",
    allCountry: "All of Bangladesh",
    services: "What we do",
    credentials: "Verified documents",
    ourTeam: "Our team",
    bestWork: "Our best work",
    moreWork: "More of our work",
    clients: "What clients say",
    verifiedClient: "Verified client",
    contact: "Contact us",
    scan: "Scan to see all our projects",
    floors: "floors",
    sqft: "sq ft",
    months: "months",
    ongoing: "Ongoing",
    completed: "Completed",
    since: "On Grihox since",
    noAbout: "We design and build quality homes and buildings.",
    teamOf: (n) => `${n} people`,
    yearsOf: (n) => `${n} years`,
  },
  bn: {
    companyProfile: "প্রতিষ্ঠানের পরিচিতি",
    projects: "প্রকল্প",
    years: "বছর",
    team: "টিম",
    rating: "রেটিং",
    newRating: "নতুন",
    verified: "Grihox যাচাই করেছে",
    about: "আমাদের কথা",
    office: "অফিস",
    areas: "যেখানে কাজ করি",
    allCountry: "সারা দেশে",
    services: "আমরা যা করি",
    credentials: "যাচাই করা কাগজ",
    ourTeam: "আমাদের দল",
    bestWork: "আমাদের সেরা কাজ",
    moreWork: "আরও কাজ",
    clients: "গ্রাহকেরা যা বলেন",
    verifiedClient: "যাচাই করা গ্রাহক",
    contact: "যোগাযোগ",
    scan: "সব প্রকল্প দেখতে scan করুন",
    floors: "তলা",
    sqft: "বর্গফুট",
    months: "মাস",
    ongoing: "চলছে",
    completed: "শেষ",
    since: "Grihox এ আছেন",
    noAbout: "আমরা মানসম্মত বাড়ি ও ভবন নকশা করি আর বানাই।",
    teamOf: (n) => `${toBanglaNumber(n)} জন`,
    yearsOf: (n) => `${toBanglaNumber(n)} বছর`,
  },
};

const img = (url, size) => (url ? url.replace("/upload/", `/upload/c_fill,${size},g_auto,q_auto:good,f_jpg/`) : "");
const num = (lang, value) => (lang === "bn" ? toBanglaNumber(value) : String(value));
const kindName = (lang, kind) => (lang === "bn" ? (PROJECT_KINDS.find(({ value }) => value === kind)?.label ?? kind) : projectKindEn(kind));
const costOf = (lang, cost) => {
  if (!cost) return "";
  if (lang === "bn") return costText(cost);
  if (cost.per === "sqft") return `৳${cost.amount.toLocaleString("en-IN")}/sq ft`;
  if (cost.amount >= 10000000) return `৳${Number((cost.amount / 10000000).toFixed(2))} crore`;
  if (cost.amount >= 100000) return `৳${Number((cost.amount / 100000).toFixed(1))} lakh`;
  return `৳${cost.amount.toLocaleString("en-IN")}`;
};

// এক পাতা — ঠিক A4 মাপ; নিচে নাম আর পাতার নম্বর
const Page = forwardRef(({ children, number, total, name, label, dark = false }, ref) => (
  <div ref={ref} data-brochure-page={number} style={{ width: A4_PX.width, height: A4_PX.height, color: INK }} className="relative flex flex-col overflow-hidden bg-white">
    <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    <footer className={cn("flex items-center justify-between px-12 py-4 text-[11px]", dark ? "text-white/70" : "border-t border-neutral-200 text-neutral-500")} style={dark ? { backgroundColor: GREEN } : undefined}>
      <span className="font-semibold">{name}</span>
      <span>
        {label} · {number}/{total}
      </span>
    </footer>
  </div>
));
Page.displayName = "Page";

const SectionTitle = ({ children }) => (
  <h2 className="flex items-center gap-3 text-[22px] font-bold" style={{ color: GREEN }}>
    <span className="h-6 w-1.5 rounded-full" style={{ backgroundColor: ACCENT }} />
    {children}
  </h2>
);

const Stat = ({ value, label }) => (
  <div className="flex flex-col rounded-xl border border-white/15 bg-white/8 px-4 py-3">
    <span className="text-[26px] leading-tight font-bold text-white">{value}</span>
    <span className="text-[12px] font-semibold tracking-wide text-white/70 uppercase">{label}</span>
  </div>
);

// প্রকল্পের ছোট তথ্য — তলা, মাপ, সময়, খরচ
const factsOf = (lang, t, project, showCost) =>
  [project.floors && `${num(lang, project.floors)} ${t.floors}`, project.sqft && `${num(lang, project.sqft.toLocaleString("en-IN"))} ${t.sqft}`, project.durationMonths && `${num(lang, project.durationMonths)} ${t.months}`, showCost && project.cost?.isShown && costOf(lang, project.cost)].filter(Boolean);

export const PAGE_ORDER = ["cover", "about", "best", "more"];

// preview এ একটা পাতা — আসল মাপে বানিয়ে ছোট করে দেখানো (PDF আসল মাপ থেকেই)
const Scaled = ({ scale, children }) => (
  <div className="shrink-0 overflow-hidden rounded-lg shadow-card ring-1 ring-border" style={{ height: A4_PX.height * scale, width: A4_PX.width * scale }}>
    <div style={{ transform: `scale(${scale})`, transformOrigin: "top left", width: A4_PX.width }}>{children}</div>
  </div>
);

// brochure এর সব পাতা — pageRefs.current[key] এ প্রতিটা পাতার node (PDF এর জন্য)
export const BrochurePages = ({ data, lang, bestIds, showPhone, showCost, link, pageRefs, scale }) => {
  const t = TEXT[lang];
  const { profile, projects, quotes } = data;
  const team = data.team ?? [];
  const best = bestIds.map((id) => projects.find(({ _id }) => _id === id)).filter(Boolean);
  const more = projects.filter(({ _id }) => !bestIds.includes(_id)).slice(0, MAX_MORE);
  const hero = best[0] ?? projects[0];
  const types = profile.types.map((type) => (lang === "bn" ? type.name : type.nameEn)).join(" · ");
  const pages = PAGE_ORDER.filter((key) => key !== "best" || best.length);
  const total = pages.length;
  const pageProps = (key) => ({
    number: pages.indexOf(key) + 1,
    total,
    name: profile.name,
    label: t.companyProfile,
    ref: (node) => {
      pageRefs.current[key] = node;
    },
  });

  return (
    <div className="flex flex-col items-center gap-4">
      <Scaled scale={scale}>
        {/* ১. প্রথম পাতা */}
        <Page {...pageProps("cover")} dark>
          <div className="flex flex-1 flex-col" style={{ background: `linear-gradient(160deg, ${GREEN} 0%, ${GREEN} 55%, ${GREEN_2} 100%)` }}>
            <div className="flex flex-col gap-6 px-12 pt-14">
              <div className="flex items-center gap-5">
                {profile.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={img(profile.photo, "w_240,h_240")} alt="" crossOrigin="anonymous" className="h-24 w-24 rounded-2xl border-2 border-white/30 bg-white object-cover" />
                ) : (
                  <span className="flex h-24 w-24 items-center justify-center rounded-2xl bg-white/10 text-[40px] font-bold text-white">{profile.name.slice(0, 1)}</span>
                )}
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold tracking-[0.2em] uppercase" style={{ color: ACCENT }}>
                    {t.companyProfile}
                  </p>
                  <h1 className="mt-1 text-[40px] leading-tight font-bold text-white">{profile.name}</h1>
                  <p className="mt-1 text-[16px] text-white/80">{types}</p>
                </div>
              </div>
              {profile.isVerified && (
                <p className="flex w-fit items-center gap-2 rounded-full px-4 py-1.5 text-[14px] font-bold" style={{ backgroundColor: ACCENT, color: GREEN }}>
                  <BadgeCheck className="h-4.5 w-4.5" aria-hidden="true" />
                  {t.verified}
                </p>
              )}
              <div className="grid grid-cols-4 gap-3">
                <Stat value={num(lang, profile.projectCount)} label={t.projects} />
                <Stat value={profile.experienceYears ? num(lang, profile.experienceYears) : "—"} label={t.years} />
                <Stat value={profile.teamSize ? num(lang, profile.teamSize) : "—"} label={t.team} />
                <Stat value={profile.ratingCount ? `★ ${num(lang, profile.ratingAvg.toFixed(1))}` : t.newRating} label={profile.ratingCount ? `${t.rating} (${num(lang, profile.ratingCount)})` : t.rating} />
              </div>
            </div>
            {hero?.photos[0] && (
              <div className="relative mt-8 flex min-h-0 flex-1 px-12 pb-10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img(hero.photos[0], "w_1400,h_1000")} alt="" crossOrigin="anonymous" className="h-full min-h-75 w-full rounded-2xl object-cover shadow-2xl" />
                <p className="absolute bottom-14 left-16 rounded-lg bg-black/55 px-3 py-1.5 text-[13px] font-semibold text-white">
                  {hero.title} · {hero.areaName}, {hero.district}
                </p>
              </div>
            )}
          </div>
        </Page>
      </Scaled>

      {/* ২. পরিচয় */}
      <Scaled scale={scale}>
        <Page {...pageProps("about")}>
          <div className="flex flex-1 flex-col gap-8 px-12 pt-12">
            <section className="flex flex-col gap-3">
              <SectionTitle>{t.about}</SectionTitle>
              <p className="line-clamp-12 text-[15px] leading-7 whitespace-pre-line text-neutral-700">{profile.about || t.noAbout}</p>
            </section>
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: Building2, label: t.office, value: [profile.officeAddress, profile.officeDistrict].filter(Boolean).join(", ") || "—" },
                { icon: MapPin, label: t.areas, value: profile.allDistricts ? t.allCountry : profile.districts.join(", ") || "—" },
                { icon: Star, label: t.years, value: profile.experienceYears ? t.yearsOf(profile.experienceYears) : "—" },
                { icon: Users, label: t.team, value: profile.teamSize ? t.teamOf(profile.teamSize) : "—" },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-start gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white" style={{ backgroundColor: GREEN_2 }}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[12px] font-semibold tracking-wide text-neutral-500 uppercase">{label}</span>
                    <span className="mt-0.5 line-clamp-3 block text-[15px] font-semibold">{value}</span>
                  </span>
                </div>
              ))}
            </div>
            <section className="flex flex-col gap-3">
              <SectionTitle>{t.services}</SectionTitle>
              <div className="flex flex-wrap gap-2">
                {profile.types.map((type) => (
                  <span key={type.key} className="rounded-full border px-4 py-1.5 text-[14px] font-semibold" style={{ borderColor: GREEN_2, color: GREEN_2 }}>
                    {lang === "bn" ? type.name : type.nameEn}
                  </span>
                ))}
              </div>
            </section>
            {(profile.verifiedDocs.length > 0 || profile.isVerified) && (
              <section className="flex flex-col gap-3">
                <SectionTitle>{t.credentials}</SectionTitle>
                <div className="flex flex-wrap gap-2">
                  {profile.verifiedDocs.map((key) => (
                    <span key={key} className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-4 py-1.5 text-[14px] font-semibold text-emerald-800">
                      <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                      {DOC_NAMES[key]?.[lang] ?? key}
                    </span>
                  ))}
                </div>
                <p className="text-[12px] text-neutral-500">{t.verified}</p>
              </section>
            )}
            {/* দলের মূল ৪ জন */}
            {team.length > 0 && (
              <section data-brochure-team className="flex flex-col gap-3">
                <SectionTitle>{t.ourTeam}</SectionTitle>
                <div className="grid grid-cols-4 gap-3">
                  {team.map((member) => (
                    <div key={member._id} className="flex flex-col items-center gap-1.5 text-center">
                      {member.thumb ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={member.thumb} alt="" crossOrigin="anonymous" className="h-24 w-24 rounded-full border-2 object-cover" style={{ borderColor: ACCENT }} />
                      ) : (
                        <span className="flex h-24 w-24 items-center justify-center rounded-full text-[32px] font-bold text-white" style={{ backgroundColor: GREEN_2 }}>
                          {member.name.slice(0, 1).toUpperCase()}
                        </span>
                      )}
                      <p className="line-clamp-2 text-[14px] leading-tight font-bold">{member.name}</p>
                      <p className="line-clamp-2 text-[12px] font-semibold" style={{ color: GREEN_2 }}>
                        {member.designation}
                      </p>
                      {member.experienceYears ? <p className="text-[11px] text-neutral-500">{t.yearsOf(member.experienceYears)}</p> : null}
                    </div>
                  ))}
                </div>
              </section>
            )}
            {/* নিচে কাজের ছবির সারি — পাতা ফাঁকা না লাগে (দল থাকলে জায়গা দলের) */}
            <div className="mt-auto flex flex-col gap-3 pb-6">
              {projects.length > 0 && team.length === 0 && (
                <div className="grid grid-cols-3 gap-3">
                  {projects.slice(0, 3).map((project) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={project._id} src={img(project.photos[0], "w_440,h_300")} alt="" crossOrigin="anonymous" className="h-37.5 w-full rounded-xl object-cover" />
                  ))}
                </div>
              )}
              <p className="text-[12px] text-neutral-400">
                {t.since} {new Date(profile.memberSince).getFullYear()}
              </p>
            </div>
          </div>
        </Page>
      </Scaled>

      {/* ৩. সেরা কাজ */}
      {best.length > 0 && (
        <Scaled scale={scale}>
          <Page {...pageProps("best")}>
            <div className="flex flex-1 flex-col gap-6 px-12 pt-10">
              <SectionTitle>{t.bestWork}</SectionTitle>
              {best.map((project) => {
                const facts = factsOf(lang, t, project, showCost);
                return (
                  <article key={project._id} className="grid grid-cols-[300px_minmax(0,1fr)] gap-5 rounded-2xl border border-neutral-200 p-4" style={{ height: best.length === 3 ? 288 : 380 }}>
                    <div className="grid grid-rows-[1fr_auto] gap-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img(project.photos[0], "w_600,h_440")} alt="" crossOrigin="anonymous" className="h-full min-h-0 w-full rounded-xl object-cover" />
                      {project.photos.length > 1 && (
                        <div className="grid grid-cols-2 gap-2">
                          {project.photos.slice(1, 3).map((url, index) => (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img key={`${project._id}-${index}`} src={img(url, "w_300,h_180")} alt="" crossOrigin="anonymous" className="h-16 w-full rounded-lg object-cover" />
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex min-w-0 flex-col gap-2">
                      <p className="text-[12px] font-bold tracking-wide uppercase" style={{ color: GREEN_2 }}>
                        {kindName(lang, project.kind)} · {project.status === "ongoing" ? t.ongoing : t.completed}
                      </p>
                      <h3 className="text-[20px] leading-snug font-bold">{project.title}</h3>
                      <p className="flex items-center gap-1 text-[13px] text-neutral-500">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        {project.areaName}, {project.district} · {num(lang, project.year)}
                      </p>
                      {facts.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {facts.map((fact) => (
                            <span key={fact} className="rounded-md bg-neutral-100 px-2 py-0.5 text-[12px] font-semibold text-neutral-700">
                              {fact}
                            </span>
                          ))}
                        </div>
                      )}
                      <p className={cn("text-[13px] leading-6 text-neutral-700", best.length === 3 ? "line-clamp-4" : "line-clamp-8")}>{project.description}</p>
                      {project.stars && (
                        <p className="mt-auto flex items-center gap-1 text-[12px] font-semibold text-amber-600">
                          {"★".repeat(project.stars)}
                          <span className="text-neutral-500">· {t.verifiedClient}</span>
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </Page>
        </Scaled>
      )}

      {/* ৪. আরও কাজ, মতামত, যোগাযোগ */}
      <Scaled scale={scale}>
        <Page {...pageProps("more")}>
          <div className="flex flex-1 flex-col gap-7 px-12 pt-10">
            {more.length > 0 && (
              <section className="flex flex-col gap-3">
                <SectionTitle>{t.moreWork}</SectionTitle>
                <div className="grid grid-cols-3 gap-3">
                  {more.map((project) => (
                    <div key={project._id} className="overflow-hidden rounded-xl border border-neutral-200">
                      {project.photos[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={img(project.photos[0], "w_420,h_280")} alt="" crossOrigin="anonymous" className="h-30 w-full object-cover" />
                      ) : (
                        <span className="block h-30 w-full bg-neutral-100" />
                      )}
                      <div className="px-3 py-2">
                        <p className="truncate text-[13px] font-bold">{project.title}</p>
                        <p className="truncate text-[11px] text-neutral-500">
                          {kindName(lang, project.kind)} · {project.areaName} · {num(lang, project.year)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
            {quotes.length > 0 && (
              <section className="flex flex-col gap-3">
                <SectionTitle>{t.clients}</SectionTitle>
                <div className={cn("grid gap-3", quotes.length > 1 ? "grid-cols-2" : "grid-cols-1")}>
                  {quotes.slice(0, more.length > 3 ? 2 : 3).map((quote) => (
                    <blockquote key={`${quote.project}-${quote.name}`} className="flex flex-col gap-2 rounded-xl p-4" style={{ backgroundColor: "#eef7f2" }}>
                      <span className="text-[14px] text-amber-500">{"★".repeat(quote.stars)}</span>
                      <p className="line-clamp-4 text-[14px] leading-6 italic">&ldquo;{quote.comment}&rdquo;</p>
                      <p className="text-[12px] font-semibold text-neutral-600">
                        {quote.name} · {t.verifiedClient}
                      </p>
                    </blockquote>
                  ))}
                </div>
              </section>
            )}
            {/* যোগাযোগ — QR scan করলে Grihox এর পাতা */}
            <section className="mt-auto mb-8 flex items-center gap-6 rounded-2xl p-6 text-white" style={{ background: `linear-gradient(135deg, ${GREEN}, ${GREEN_2})` }}>
              <div className="flex min-w-0 flex-1 flex-col gap-2.5">
                <p className="text-[22px] font-bold">{t.contact}</p>
                {showPhone && (
                  <p className="flex items-center gap-2 text-[16px] font-semibold">
                    <Phone className="h-4.5 w-4.5" style={{ color: ACCENT }} aria-hidden="true" />
                    {profile.phone}
                  </p>
                )}
                {showPhone && profile.whatsapp && profile.whatsapp !== profile.phone && (
                  <p className="flex items-center gap-2 text-[16px] font-semibold">
                    <MessageCircle className="h-4.5 w-4.5" style={{ color: ACCENT }} aria-hidden="true" />
                    {profile.whatsapp}
                  </p>
                )}
                {profile.website && (
                  <p className="flex items-center gap-2 text-[14px] break-all text-white/85">
                    <Globe className="h-4 w-4 shrink-0" style={{ color: ACCENT }} aria-hidden="true" />
                    {profile.website.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                  </p>
                )}
                {(profile.officeAddress || profile.officeDistrict) && (
                  <p className="flex items-center gap-2 text-[14px] text-white/85">
                    <Building2 className="h-4 w-4 shrink-0" style={{ color: ACCENT }} aria-hidden="true" />
                    {[profile.officeAddress, profile.officeDistrict].filter(Boolean).join(", ")}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 flex-col items-center gap-2">
                <div className="rounded-xl bg-white p-2.5">
                  <QRCodeSVG value={link} size={120} />
                </div>
                <span className="max-w-37.5 text-center text-[11px] text-white/80">{t.scan}</span>
              </div>
            </section>
          </div>
        </Page>
      </Scaled>
    </div>
  );
};

// preview এর চওড়া দেখে কতটা ছোট
const usePreviewScale = (ref, isOpen) => {
  const [scale, setScale] = useState(0.4);
  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const observer = new ResizeObserver(([entry]) => setScale(Math.min(0.75, entry.contentRect.width / A4_PX.width)));
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, isOpen]);
  return scale;
};

// Share & QR → "Company brochure (PDF)" — ভাষা, সেরা কাজ বাছা, ফোন ও খরচ দেখানো, preview, Download
const BrochureBuilder = () => {
  const { data: mine } = useGetMyEngineerProfileQuery();
  const plan = mine?.data?.plan;
  const isPremium = BROCHURE_PLANS.includes(plan);
  const { data, isLoading, error } = useGetEngineerBrochureQuery(undefined, { skip: !mine || !isPremium });
  const brochure = data?.data;
  const [lang, setLang] = useState("en");
  const [chosen, setChosen] = useState(null);
  const [showPhone, setShowPhone] = useState(true);
  const [showCost, setShowCost] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [isMaking, setIsMaking] = useState(false);
  const pageRefs = useRef({});
  const previewRef = useRef(null);
  const scale = usePreviewScale(previewRef, isOpen && Boolean(brochure));
  const defaultBest = brochure ? (brochure.projects.some(({ isFeatured }) => isFeatured) ? brochure.projects.filter(({ isFeatured }) => isFeatured) : brochure.projects).slice(0, MAX_BEST).map(({ _id }) => _id) : [];
  const bestIds = chosen ?? defaultBest;
  const toggleBest = (id) => setChosen(bestIds.includes(id) ? bestIds.filter((one) => one !== id) : bestIds.length < MAX_BEST ? [...bestIds, id] : bestIds);

  const download = async () => {
    setIsMaking(true);
    try {
      const nodes = PAGE_ORDER.map((key) => pageRefs.current[key]).filter(Boolean);
      // ছবি পুরো আসার পরে ছবি নেওয়া
      const waiting = nodes.flatMap((node) => [...node.querySelectorAll("img")]).filter((image) => !image.complete);
      await Promise.all(
        waiting.map(
          (image) =>
            new Promise((resolve) => {
              image.addEventListener("load", resolve, { once: true });
              image.addEventListener("error", resolve, { once: true });
            })
        )
      );
      await downloadPagesPdf(nodes, `${brochure.profile.name.replace(/[^\p{L}\p{N}]+/gu, "-")}-company-profile.pdf`);
      toast.success("Brochure downloaded");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not make the PDF. Please try again."));
    } finally {
      setIsMaking(false);
    }
  };

  if (mine && !isPremium) {
    return (
      <section data-brochure-locked className="flex items-start gap-3 rounded-2xl border border-warning/30 bg-warning-soft/60 p-4 shadow-card">
        <Lock className="mt-0.5 h-5 w-5 shrink-0 text-warning" aria-hidden="true" />
        <div className="min-w-0">
          <h2 className="font-bold">Company brochure (PDF) — Business</h2>
          <p className="text-sm text-muted">A ready company profile with your best projects, client feedback and a QR code.</p>
          <Link href="/engineer/plan" className="mt-1 inline-block text-sm font-semibold text-primary hover:underline">
            See plans
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section data-brochure className="@container flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4 shadow-card @xl:p-5">
      <div className="flex flex-col gap-3 @xl:flex-row @xl:items-center @xl:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-primary to-sidebar-end text-primary-foreground">
            <FileText className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-bold">Company brochure (PDF)</h2>
            <p className="text-sm text-muted">A ready company profile — cover, about, best work, more projects, client feedback and contact with a QR code. Send it on WhatsApp or print it.</p>
          </div>
        </div>
        <Button data-brochure-open variant={isOpen ? "secondary" : "primary"} onClick={() => setIsOpen((open) => !open)} disabled={isLoading || Boolean(error)}>
          {isOpen ? "Hide" : "Create brochure"}
        </Button>
      </div>
      {error && <p className="text-sm text-danger">{getErrorMessage(error, "Could not load your brochure.")}</p>}
      {isLoading && <Skeleton className="h-24 w-full" />}

      {isOpen && brochure && (
        <div className="grid gap-5 @4xl:grid-cols-[300px_minmax(0,1fr)]">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <span className="text-sm font-semibold">Language</span>
              <div role="group" aria-label="Language" className="flex rounded-lg border border-primary/15 bg-primary-soft/70 p-0.5">
                {[
                  { value: "en", label: "English" },
                  { value: "bn", label: "বাংলা" },
                ].map(({ value, label }) => (
                  <button key={value} type="button" data-brochure-lang={value} aria-pressed={lang === value} onClick={() => setLang(value)} className={cn("min-h-9 flex-1 rounded-md text-sm font-semibold transition-colors", lang === value ? "bg-primary text-primary-foreground" : "text-primary/75 hover:text-primary")}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-semibold">Best work page</span>
                <span className="text-xs font-semibold text-primary tabular-nums">
                  {bestIds.length}/{MAX_BEST}
                </span>
              </div>
              {brochure.projects.length === 0 ? (
                <p className="rounded-lg bg-background px-3 py-2 text-sm text-muted">
                  Add projects to your{" "}
                  <Link href="/engineer/projects?add=1" className="font-semibold text-primary hover:underline">
                    portfolio
                  </Link>{" "}
                  to show them here.
                </p>
              ) : (
                <ul className="flex max-h-72 flex-col gap-1.5 overflow-y-auto pr-1">
                  {brochure.projects.map((project) => {
                    const isOn = bestIds.includes(project._id);
                    return (
                      <li key={project._id}>
                        <button type="button" data-brochure-project={project.title} aria-pressed={isOn} disabled={!isOn && bestIds.length >= MAX_BEST} onClick={() => toggleBest(project._id)} className={cn("flex w-full items-center gap-2.5 rounded-lg border bg-surface p-1.5 text-left text-sm transition-colors disabled:opacity-50", isOn ? "border-primary ring-2 ring-primary/20" : "border-input hover:border-primary/50")}>
                          {project.photos[0] ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={img(project.photos[0], "w_120,h_90")} alt="" className="h-9 w-12 shrink-0 rounded object-cover" />
                          ) : (
                            <span className="h-9 w-12 shrink-0 rounded bg-primary-soft" />
                          )}
                          <span className="min-w-0 flex-1 truncate font-semibold">{project.title}</span>
                          {project.isFeatured && <Star className="h-3.5 w-3.5 shrink-0 fill-warning text-warning" aria-label="Featured" />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
              <p className="text-xs text-muted">The rest show as &quot;More of our work&quot; (up to {MAX_MORE}).</p>
            </div>
            <div className="flex flex-col gap-1 rounded-lg bg-background px-3">
              <Checkbox id="brochurePhone" label="Show phone number" checked={showPhone} onChange={(e) => setShowPhone(e.target.checked)} />
              <Checkbox id="brochureCost" label="Show project costs" description="Only costs you made public" checked={showCost} onChange={(e) => setShowCost(e.target.checked)} />
            </div>
            <Button size="lg" data-brochure-download isLoading={isMaking} onClick={download}>
              <Download className="h-4 w-4" aria-hidden="true" />
              Download PDF
            </Button>
          </div>
          <div ref={previewRef} data-brochure-preview className="min-w-0 rounded-xl bg-canvas p-3">
            <BrochurePages data={brochure} lang={lang} bestIds={bestIds} showPhone={showPhone} showCost={showCost} link={`${window.location.origin}${engineerPath(brochure.profile)}`} pageRefs={pageRefs} scale={scale} />
          </div>
        </div>
      )}
    </section>
  );
};

export default BrochureBuilder;
