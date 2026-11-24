import { Building2, HardHat, Truck, Wrench } from "lucide-react";

// Grihox এ কে কোন portal এ — account খোলা, login আর খোঁজার পাতা
// ready নয় মানে portal এখনো চালু হয়নি; সেবা দিতে চাইলে আগাম নাম লেখানো
export const PORTALS = [
  { key: "owner", title: "বাড়ি, মার্কেট বা সমিতি", hint: "ভাড়া, বিল আর হিসাব রাখি", icon: Building2, ready: true, join: "/register?as=owner", login: "/login?as=owner" },
  { key: "mistri", title: "মিস্ত্রি", hint: "ইলেকট্রিশিয়ান, প্লাম্বার, রং, গ্যাস…", icon: Wrench, ready: true, join: "/mistri/join", login: "/mistri/login", find: "/find-mistri" },
  { key: "vehicle", title: "পিকআপ ও ট্রাকের মালিক", hint: "ভ্যান, পিকআপ, ট্রাক, মালামাল তোলার লোক", icon: Truck, ready: true, join: "/vehicle/join", login: "/vehicle/login", find: "/find-vehicle" },
  { key: "engineer", title: "ইঞ্জিনিয়ার ও নির্মাণ", hint: "ডেভেলপার, ঠিকাদার, আর্কিটেক্ট, interior", icon: HardHat, ready: true, join: "/engineer/join", login: "/engineer/login", find: "/find-engineer" },
];

// কোন account কোথায় থাকে — ভুল জায়গায় এলে নিজের portal এ
export const HOME_OF = { owner: "/dashboard", mistri: "/mistri", vehicle: "/vehicle", engineer: "/engineer", customer: "/booking" };

// ভুল portal এ login — কোন account, আর কোথায় login করবেন
export const WRONG_PORTALS = {
  WRONG_PORTAL_OWNER: { text: "এটা বাড়ি বা মার্কেটের মালিকের account।", link: "/login?as=owner", action: "মূল login পাতায় যান" },
  WRONG_PORTAL_MISTRI: { text: "এটা মিস্ত্রি account।", link: "/mistri/login", action: "মিস্ত্রি portal-এ login করুন" },
  WRONG_PORTAL_VEHICLE: { text: "এটা গাড়িওয়ালার account।", link: "/vehicle/login", action: "গাড়িওয়ালা portal-এ login করুন" },
  WRONG_PORTAL_ENGINEER: { text: "এটা ইঞ্জিনিয়ার ও নির্মাণের account।", link: "/engineer/login", action: "নির্মাণ portal-এ login করুন" },
  WRONG_PORTAL_CUSTOMER: { text: "এটা গ্রাহকের account — password লাগে না।", link: "/booking/login", action: "ইমেইলে কোড নিয়ে login করুন" },
};

// public menu — To-Let আর তিন ধরনের খোঁজা, প্রতিটা আলাদা পাতা
export const FIND_LINKS = [
  { label: "To-Let", href: "/to-let" },
  { label: "মিস্ত্রি খুঁজুন", href: "/find-mistri" },
  { label: "পিকআপ ও ট্রাক ভাড়া", href: "/find-vehicle" },
  { label: "ইঞ্জিনিয়ার ও নির্মাণ", href: "/find-engineer" },
];
