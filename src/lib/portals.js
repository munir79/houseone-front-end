import { Building2, HardHat, Truck, Wrench } from "lucide-react";

// HouseOne এ কে কোন portal এ — account খোলা, login আর খোঁজার পাতা
// ready নয় মানে portal এখনো চালু হয়নি; সেবা দিতে চাইলে আগাম নাম লেখানো
export const PORTALS = [
  { key: "owner", title: "বাড়ি, মার্কেট বা সমিতি", hint: "ভাড়া, বিল আর হিসাব রাখি", icon: Building2, ready: true, join: "/register?as=owner", login: "/login?as=owner" },
  { key: "mistri", title: "মিস্ত্রি", hint: "ইলেকট্রিশিয়ান, প্লাম্বার, রং, গ্যাস…", icon: Wrench, ready: true, join: "/mistri/join", login: "/mistri/login", find: "/find-mistri" },
  { key: "vehicle", title: "পিকআপ ও ট্রাকের মালিক", hint: "ভ্যান, পিকআপ, ট্রাক, মালামাল তোলার লোক", icon: Truck, ready: false, join: "/join/vehicle", find: "/find-vehicle" },
  { key: "engineer", title: "ইঞ্জিনিয়ার ও নির্মাণ", hint: "ডেভেলপার, ঠিকাদার, স্থপতি, interior", icon: HardHat, ready: false, join: "/join/engineer", find: "/find-engineer" },
];

// public menu — To-Let আর তিন ধরনের খোঁজা, প্রতিটা আলাদা পাতা
export const FIND_LINKS = [
  { label: "To-Let", href: "/to-let" },
  { label: "মিস্ত্রি খুঁজুন", href: "/find-mistri" },
  { label: "পিকআপ ও ট্রাক ভাড়া", href: "/find-vehicle" },
  { label: "ইঞ্জিনিয়ার ও নির্মাণ", href: "/find-engineer" },
];
