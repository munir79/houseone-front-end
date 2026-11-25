import { BarChart3, FolderKanban, Hand, HardHat, Inbox, LayoutDashboard, LifeBuoy, PhoneCall, QrCode, Settings, Star, UserRound } from "lucide-react";
import { areaText, engineerPath, typesText } from "@/lib/engineerOptions";
import {
  useFlagEngineerReviewMutation,
  useGetEngineerStatsQuery,
  useGetMyEngineerProfileQuery,
  useLazyGetMyEngineerReviewsQuery,
  useReplyEngineerReviewMutation,
  useSetEngineerBusyMutation,
} from "@/redux/features/engineer/engineerApi";

// ইঞ্জিনিয়ার ও নির্মাণের portal — গ্রাহকের নতুন কাজ আর নিজের প্রকল্প আগে
const NAV = [
  { label: "ড্যাশবোর্ড", href: "/engineer", icon: LayoutDashboard, exact: true },
  { label: "নতুন কাজ", href: "/engineer/posts", icon: Inbox },
  { label: "প্রকল্প", href: "/engineer/projects", icon: FolderKanban },
  { label: "আমার সাড়া", href: "/engineer/responses", icon: Hand },
  { label: "প্রোফাইল", href: "/engineer/profile", icon: UserRound },
  { label: "রেটিং ও রিভিউ", href: "/engineer/reviews", icon: Star },
  { label: "শেয়ার ও QR", href: "/engineer/share", icon: QrCode },
  { label: "গ্রাহকের যোগাযোগ", href: "/engineer/contacts", icon: PhoneCall },
  { label: "হিসাব", href: "/engineer/stats", icon: BarChart3 },
  { label: "সেটিংস", href: "/engineer/settings", icon: Settings },
  { label: "সাহায্য", href: "/engineer/help", icon: LifeBuoy, soon: true },
];

export const ENGINEER_PORTAL = {
  accountType: "engineer",
  base: "/engineer",
  label: "নির্মাণ",
  portalLabel: "ইঞ্জিনিয়ার ও নির্মাণ portal",
  icon: HardHat,
  nav: NAV,
  bottomNav: NAV.slice(0, 4),
  shortNames: { "/engineer": "হোম", "/engineer/posts": "নতুন কাজ", "/engineer/projects": "প্রকল্প", "/engineer/responses": "সাড়া" },
  titles: { ...Object.fromEntries(NAV.map(({ href, label }) => [href, label])), "/engineer/notifications": "নোটিশ", "/engineer/more": "আরও", "/engineer/projects/new": "নতুন প্রকল্প" },
  publicPath: engineerPath,
  shareText: (profile, link) => `${profile.name} — ${typesText(profile.types)}\n${areaText(profile)}\nশেষ করা প্রকল্প দেখুন Grihox এ: ${link}`,
  uploadTarget: "engineer",
  useProfile: useGetMyEngineerProfileQuery,
  useSetBusy: useSetEngineerBusyMutation,
  useStats: useGetEngineerStatsQuery,
  useLazyReviews: useLazyGetMyEngineerReviewsQuery,
  useReply: useReplyEngineerReviewMutation,
  useFlag: useFlagEngineerReviewMutation,
};
