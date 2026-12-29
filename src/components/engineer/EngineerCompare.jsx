"use client";

import { BadgeCheck } from "lucide-react";
import CompareTable from "@/components/compare/CompareTable";
import { areaText, engineerPath, typesText } from "@/lib/engineerOptions";
import { banglaDate } from "@/lib/listingOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

const PAPER_NAMES = { ieb: "IEB", iab: "IAB", rajuk: "RAJUK", tradeLicense: "ট্রেড লাইসেন্স" };
const papersOf = (item) => Object.entries(item.papers).filter(([, has]) => has).map(([key]) => PAPER_NAMES[key]);
const taka = (amount) => `৳${toBanglaNumber(amount.toLocaleString("en-IN"))}`;
// রেটিং অল্প মানুষের হলে মাঝামাঝি ধরে — ১ জনের ৫ তারা ৫০ জনের ৪.৮ এর উপরে নয় (খোঁজার মতোই)
const fairRating = ({ ratingAvg, ratingCount }) => (ratingAvg * ratingCount + 3.5 * 5) / (ratingCount + 5);
const countOrDash = (value, unit) => (value ? `${toBanglaNumber(value)}${unit}` : "—");

const ROWS = [
  { key: "rating", label: "রেটিং", show: (e) => (e.ratingCount ? `★ ${toBanglaNumber(e.ratingAvg.toFixed(1))} (${toBanglaNumber(e.ratingCount)} জন)` : "এখনো নেই"), score: (e) => (e.ratingCount ? fairRating(e) : null) },
  { key: "projects", label: "দেখানো প্রকল্প", show: (e) => `${toBanglaNumber(e.projectCount)}টা`, score: (e) => e.projectCount },
  { key: "reviewed", label: "গ্রাহকের যাচাই করা মতামত সহ প্রকল্প", show: (e) => `${toBanglaNumber(e.reviewedCount)}টা`, score: (e) => e.reviewedCount },
  {
    key: "cost",
    label: "খরচ (প্রতি বর্গফুট)",
    text: (e) => (e.cost ? `${e.cost.min}-${e.cost.max}` : ""),
    show: (e) =>
      e.cost ? (
        <>
          <span className="block font-semibold">{e.cost.min === e.cost.max ? taka(e.cost.min) : `${taka(e.cost.min)} – ${taka(e.cost.max)}`}</span>
          <span className="block text-xs font-normal text-muted">এঁর দেখানো {toBanglaNumber(e.cost.count)}টা প্রকল্প থেকে</span>
        </>
      ) : (
        <span className="text-muted">দেখাননি</span>
      ),
  },
  { key: "experience", label: "অভিজ্ঞতা", show: (e) => countOrDash(e.experienceYears, " বছর"), score: (e) => e.experienceYears ?? 0 },
  {
    key: "verified",
    label: "Grihox যাচাই",
    text: (e) => String(e.isVerified),
    show: (e) =>
      e.isVerified ? (
        <span className="flex items-center gap-1">
          <BadgeCheck className="h-4 w-4 text-success" aria-hidden="true" />
          যাচাই করা
        </span>
      ) : (
        "এখনো নয়"
      ),
    score: (e) => (e.isVerified ? 1 : 0),
  },
  { key: "papers", label: "যাচাই করা কাগজ", text: (e) => papersOf(e).join(), show: (e) => papersOf(e).join(" · ") || "—", score: (e) => papersOf(e).length },
  { key: "types", label: "কী কাজ করেন", show: (e) => typesText(e.types) },
  { key: "kinds", label: "করা প্রকল্পের ধরন", show: (e) => e.projectKinds.join(", ") || "—" },
  { key: "videos", label: "ভিডিও সহ প্রকল্প", show: (e) => `${toBanglaNumber(e.videoCount)}টা`, score: (e) => e.videoCount },
  { key: "latest", label: "শেষ প্রকল্পের বছর", show: (e) => (e.latestYear ? toBanglaNumber(e.latestYear) : "—"), score: (e) => e.latestYear },
  { key: "team", label: "একক / প্রতিষ্ঠান", show: (e) => `${e.kind === "company" ? "প্রতিষ্ঠান" : "একক"}${e.teamSize ? ` · টিমে ${toBanglaNumber(e.teamSize)} জন` : ""}` },
  { key: "office", label: "অফিস", show: (e) => e.officeDistrict || "—" },
  { key: "area", label: "কাজের জেলা", show: (e) => areaText(e) || "—" },
  { key: "busy", label: "এখন", text: (e) => String(e.isBusy), show: (e) => (e.isBusy ? "ব্যস্ত — ফোন করে জানুন" : "কাজ নিচ্ছেন"), score: (e) => (e.isBusy ? 0 : 1) },
  { key: "joined", label: "Grihox এ যোগ", show: (e) => (e.joinedAt ? banglaDate(e.joinedAt) : "—") },
];

const EngineerCompare = ({ items }) => <CompareTable kind="engineer" items={items} rows={ROWS} hrefOf={engineerPath} subtitleOf={(e) => typesText(e.types)} />;

export default EngineerCompare;
