import { BarChart3, Images, LayoutDashboard, LifeBuoy, PhoneCall, QrCode, Settings, Star, UserRound } from "lucide-react";

// মিস্ত্রির portal এর menu — soon গুলো দেখায় কিন্তু চাপা যায় না
export const MISTRI_NAV = [
  { label: "ড্যাশবোর্ড", href: "/mistri", icon: LayoutDashboard, exact: true },
  { label: "আমার প্রোফাইল", href: "/mistri/profile", icon: UserRound },
  { label: "কাজের ছবি", href: "/mistri/photos", icon: Images },
  { label: "শেয়ার ও QR", href: "/mistri/share", icon: QrCode },
  { label: "গ্রাহকের যোগাযোগ", href: "/mistri/contacts", icon: PhoneCall, soon: true },
  { label: "রেটিং ও রিভিউ", href: "/mistri/reviews", icon: Star, soon: true },
  { label: "হিসাব", href: "/mistri/stats", icon: BarChart3, soon: true },
  { label: "সেটিংস", href: "/mistri/settings", icon: Settings },
  { label: "সাহায্য", href: "/mistri/help", icon: LifeBuoy, soon: true },
];

// ফোনের নিচের menu — প্রথম ৪টা, বাকিগুলো "আরও" পাতায়
export const MISTRI_BOTTOM_NAV = MISTRI_NAV.slice(0, 4);

// header এ পাতার নাম
export const MISTRI_PAGE_TITLES = {
  ...Object.fromEntries(MISTRI_NAV.map(({ href, label }) => [href, label])),
  "/mistri/notifications": "নোটিশ",
  "/mistri/more": "আরও",
};
