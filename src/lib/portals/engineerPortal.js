import { BarChart3, ContactRound, FolderKanban, Hand, HardHat, Inbox, LayoutDashboard, LifeBuoy, QrCode, ScrollText, Settings, ShieldCheck, Star, UserRound, Users } from "lucide-react";
import { areaText, engineerPath, typesText, typesTextEn } from "@/lib/engineerOptions";
import {
  useFlagEngineerReviewMutation,
  useGetEngineerStatsQuery,
  useGetMyEngineerProfileQuery,
  useLazyGetMyEngineerReviewsQuery,
  useReplyEngineerReviewMutation,
  useSetEngineerBusyMutation,
  useGetEngineerBadgesQuery,
  useMarkEngineerSeenMutation,
} from "@/redux/features/engineer/engineerApi";

// ইঞ্জিনিয়ার ও নির্মাণের portal — কাজ পাওয়া, কাজ দেখানো, সুনাম, account; ভাগ ধরে
// এই portal English এ — যাঁরা ব্যবহার করেন (ইঞ্জিনিয়ার, আর্কিটেক্ট, ডেভেলপার) English এ কাজ করেন
const NAV = [
  { label: "Dashboard", href: "/engineer", icon: LayoutDashboard, exact: true },
  { label: "New Leads", href: "/engineer/posts", icon: Inbox, badgeKey: "posts", group: "work" },
  { label: "My Responses", href: "/engineer/responses", icon: Hand, badgeKey: "responses", seenKey: "engineer_responses", group: "work" },
  // গ্রাহকের খাতা — কে ফোন করলেন, অবস্থা, পরে কবে ফোন
  { label: "Clients", href: "/engineer/clients", icon: ContactRound, group: "work" },
  { label: "Portfolio", href: "/engineer/projects", icon: FolderKanban, group: "show" },
  // দল — শুধু company / firm
  { label: "Team", href: "/engineer/team", icon: Users, group: "show", companyOnly: true },
  { label: "Profile", href: "/engineer/profile", icon: UserRound, group: "show" },
  { label: "Share & QR", href: "/engineer/share", icon: QrCode, group: "show", proOnly: true },
  { label: "Ratings & Reviews", href: "/engineer/reviews", icon: Star, group: "trust", proOnly: true },
  { label: "Verification", href: "/engineer/verification", icon: ShieldCheck, group: "trust" },
  { label: "Insights", href: "/engineer/stats", icon: BarChart3, group: "trust", proOnly: true },
  { label: "Plan & Rules", href: "/engineer/plan", icon: ScrollText, group: "account" },
  { label: "Settings", href: "/engineer/settings", icon: Settings, group: "account" },
  { label: "Help", href: "/engineer/help", icon: LifeBuoy, group: "account" },
];
// phone এর নিচের bar — নতুন কাজ আর সাড়া পাশাপাশি
const BOTTOM = ["/engineer", "/engineer/posts", "/engineer/responses", "/engineer/projects"];

export const ENGINEER_PORTAL = {
  accountType: "engineer",
  base: "/engineer",
  lang: "en",
  label: "Construction",
  portalLabel: "Engineering & Construction",
  icon: HardHat,
  nav: NAV,
  bottomNav: BOTTOM.map((href) => NAV.find((item) => item.href === href)),
  // একক ইঞ্জিনিয়ারের menu তে Team নেই; Free তে Pro পাতার পাশে 🔒
  navFor: (profile) => NAV.filter((item) => !item.companyOnly || profile.kind === "company").map((item) => (item.proOnly && profile.plan === "free" ? { ...item, locked: true } : item)),
  shortNames: { "/engineer": "Home", "/engineer/posts": "Leads", "/engineer/projects": "Portfolio", "/engineer/responses": "Responses" },
  titles: { ...Object.fromEntries(NAV.map(({ href, label }) => [href, label])), "/engineer/notifications": "Notifications", "/engineer/more": "More" },
  // account এর ছবির পাশে নামের নিচে — কী কাজ করেন
  subtitleOf: (profile) => typesTextEn(profile.types),
  publicPath: engineerPath,
  shareText: (profile, link) => `${profile.name} — ${typesText(profile.types)}\n${areaText(profile)}\nশেষ করা প্রকল্প দেখুন Grihox এ: ${link}`,
  uploadTarget: "engineer",
  useProfile: useGetMyEngineerProfileQuery,
  useBadges: useGetEngineerBadgesQuery,
  useMarkSeen: useMarkEngineerSeenMutation,
  useSetBusy: useSetEngineerBusyMutation,
  useStats: useGetEngineerStatsQuery,
  useLazyReviews: useLazyGetMyEngineerReviewsQuery,
  useReply: useReplyEngineerReviewMutation,
  useFlag: useFlagEngineerReviewMutation,
};
