import { BarChart3, Hand, Images, Inbox, LayoutDashboard, LifeBuoy, PhoneCall, QrCode, ScrollText, Settings, ShieldCheck, Star, UserRound, Wrench } from "lucide-react";
import { mistriPath, workNames } from "@/lib/mistriOptions";
import {
  useFlagMistriReviewMutation,
  useGetMistriStatsQuery,
  useGetMyMistriProfileQuery,
  useLazyGetMyMistriReviewsQuery,
  useReplyMistriReviewMutation,
  useSaveMistriPhotosMutation,
  useSetMistriBusyMutation,
  useGetMistriBadgesQuery,
  useMarkMistriSeenMutation,
} from "@/redux/features/mistri/mistriApi";

// মিস্ত্রির portal — menu, ঠিকানা আর API; সাধারণ portal অংশগুলো এখান থেকে পড়ে; কাছের কাজ আগে
const NAV = [
  { label: "ড্যাশবোর্ড", href: "/mistri", icon: LayoutDashboard, exact: true },
  { label: "কাছের কাজ", href: "/mistri/jobs", icon: Inbox, badgeKey: "jobs", group: "work" },
  { label: "আমার সাড়া", href: "/mistri/responses", icon: Hand, badgeKey: "responses", seenKey: "mistri_responses", group: "work" },
  { label: "কে নম্বর নিয়েছেন", href: "/mistri/contacts", icon: PhoneCall, group: "work" },
  { label: "আমার প্রোফাইল", href: "/mistri/profile", icon: UserRound, group: "show" },
  { label: "কাজের ছবি", href: "/mistri/photos", icon: Images, group: "show" },
  { label: "শেয়ার ও QR", href: "/mistri/share", icon: QrCode, group: "show", proOnly: true },
  { label: "রেটিং ও রিভিউ", href: "/mistri/reviews", icon: Star, group: "trust", proOnly: true },
  { label: "হিসাব", href: "/mistri/stats", icon: BarChart3, group: "trust", proOnly: true },
  { label: "যাচাই", href: "/mistri/verification", icon: ShieldCheck, group: "account" },
  { label: "প্ল্যান ও নিয়ম", href: "/mistri/plan", icon: ScrollText, group: "account" },
  { label: "সেটিংস", href: "/mistri/settings", icon: Settings, group: "account" },
  { label: "সাহায্য", href: "/mistri/help", icon: LifeBuoy, group: "account" },
];
const BOTTOM = ["/mistri", "/mistri/jobs", "/mistri/responses", "/mistri/profile"];

export const MISTRI_PORTAL = {
  accountType: "mistri",
  base: "/mistri",
  label: "মিস্ত্রি",
  portalLabel: "মিস্ত্রি portal",
  icon: Wrench,
  nav: NAV,
  bottomNav: BOTTOM.map((href) => NAV.find((item) => item.href === href)),
  // Free তে Pro পাতার পাশে 🔒
  navFor: (profile) => NAV.map((item) => (item.proOnly && profile.plan === "free" ? { ...item, locked: true } : item)),
  shortNames: { "/mistri": "হোম", "/mistri/jobs": "কাজ", "/mistri/responses": "সাড়া", "/mistri/profile": "প্রোফাইল" },
  titles: { ...Object.fromEntries(NAV.map(({ href, label }) => [href, label])), "/mistri/notifications": "নোটিশ", "/mistri/more": "আরও" },
  publicPath: mistriPath,
  shareText: (profile, link) => `${profile.name} — ${workNames(profile.workTypes)}\n${profile.areaName}\nGrihox এ দেখুন: ${link}`,
  photosHint: "আগের করা কাজের পরিষ্কার ছবি দিন — কাজের আগে আর পরে হলে আরও ভালো। আপনার পাতায় গ্রাহক এগুলো দেখবেন।",
  uploadTarget: "mistri",
  useProfile: useGetMyMistriProfileQuery,
  useBadges: useGetMistriBadgesQuery,
  useMarkSeen: useMarkMistriSeenMutation,
  useSetBusy: useSetMistriBusyMutation,
  useSavePhotos: useSaveMistriPhotosMutation,
  useStats: useGetMistriStatsQuery,
  useLazyReviews: useLazyGetMyMistriReviewsQuery,
  useReply: useReplyMistriReviewMutation,
  useFlag: useFlagMistriReviewMutation,
};
