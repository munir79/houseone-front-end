import { BarChart3, FolderKanban, HardHat, LayoutDashboard, LifeBuoy, PhoneCall, QrCode, Settings, Star, UserRound } from "lucide-react";
import { areaText, engineerPath, typesText } from "@/lib/engineerOptions";
import {
  useFlagEngineerReviewMutation,
  useGetEngineerStatsQuery,
  useGetMyEngineerProfileQuery,
  useLazyGetMyEngineerReviewsQuery,
  useReplyEngineerReviewMutation,
  useSetEngineerBusyMutation,
} from "@/redux/features/engineer/engineerApi";

// ইঞ্জিনিয়ার ও নির্মাণের portal — প্রকল্পই মূল, তাই ড্যাশবোর্ডের পরেই
const NAV = [
  { label: "ড্যাশবোর্ড", href: "/engineer", icon: LayoutDashboard, exact: true },
  { label: "প্রকল্প", href: "/engineer/projects", icon: FolderKanban },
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
  shortNames: { "/engineer": "হোম", "/engineer/projects": "প্রকল্প", "/engineer/profile": "প্রোফাইল", "/engineer/reviews": "রিভিউ" },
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
