import { BarChart3, CalendarCheck, Gavel, Images, Inbox, LayoutDashboard, LifeBuoy, PhoneCall, QrCode, Settings, Star, Truck, UserRound } from "lucide-react";
import { vehiclePath, vehicleTypesText } from "@/lib/vehicleOptions";
import {
  useFlagVehicleReviewMutation,
  useGetMyVehicleProfileQuery,
  useGetVehicleStatsQuery,
  useLazyGetMyVehicleReviewsQuery,
  useReplyVehicleReviewMutation,
  useSaveVehiclePhotosMutation,
  useSetVehicleBusyMutation,
} from "@/redux/features/vehicle/vehicleApi";

// গাড়িওয়ালার portal — menu, ঠিকানা আর API; বুকিং আর বিড আগে, তারপর প্রোফাইল
const NAV = [
  { label: "ড্যাশবোর্ড", href: "/vehicle", icon: LayoutDashboard, exact: true },
  { label: "নতুন অনুরোধ", href: "/vehicle/requests", icon: Inbox },
  { label: "আমার বিড", href: "/vehicle/bids", icon: Gavel },
  { label: "বুকিং", href: "/vehicle/bookings", icon: CalendarCheck },
  { label: "প্রোফাইল ও গাড়ি", href: "/vehicle/profile", icon: UserRound },
  { label: "কাজের ছবি", href: "/vehicle/photos", icon: Images },
  { label: "শেয়ার ও QR", href: "/vehicle/share", icon: QrCode },
  { label: "গ্রাহকের যোগাযোগ", href: "/vehicle/contacts", icon: PhoneCall },
  { label: "রেটিং ও রিভিউ", href: "/vehicle/reviews", icon: Star },
  { label: "হিসাব", href: "/vehicle/stats", icon: BarChart3 },
  { label: "সেটিংস", href: "/vehicle/settings", icon: Settings },
  { label: "সাহায্য", href: "/vehicle/help", icon: LifeBuoy, soon: true },
];

export const VEHICLE_PORTAL = {
  accountType: "vehicle",
  base: "/vehicle",
  label: "গাড়িওয়ালা",
  portalLabel: "গাড়িওয়ালা portal",
  icon: Truck,
  nav: NAV,
  bottomNav: NAV.slice(0, 4),
  shortNames: { "/vehicle": "হোম", "/vehicle/requests": "অনুরোধ", "/vehicle/bids": "বিড", "/vehicle/bookings": "বুকিং" },
  titles: { ...Object.fromEntries(NAV.map(({ href, label }) => [href, label])), "/vehicle/notifications": "নোটিশ", "/vehicle/more": "আরও" },
  publicPath: vehiclePath,
  shareText: (profile, link) => `${profile.name} — ${vehicleTypesText(profile.vehicles)}\n${profile.garages.map(({ areaName }) => areaName).join(", ")}\nGrihox এ দেখুন: ${link}`,
  photosHint: "আগের শিফটিংয়ের ছবি দিন — গাড়ি, মাল তোলা, প্যাকিং। আপনার পাতায় গ্রাহক এগুলো দেখবেন।",
  uploadTarget: "vehicle",
  useProfile: useGetMyVehicleProfileQuery,
  useSetBusy: useSetVehicleBusyMutation,
  useSavePhotos: useSaveVehiclePhotosMutation,
  useStats: useGetVehicleStatsQuery,
  useLazyReviews: useLazyGetMyVehicleReviewsQuery,
  useReply: useReplyVehicleReviewMutation,
  useFlag: useFlagVehicleReviewMutation,
};
