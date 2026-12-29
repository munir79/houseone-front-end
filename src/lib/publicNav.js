import { BadgeDollarSign, Building2, FileText, HardHat, Headset, Home, Info, Landmark, LifeBuoy, ReceiptText, ShieldCheck, Store, Tag, Truck, Wrench } from "lucide-react";

// public পাতার menu — header, ফোনের menu আর footer একই তালিকা থেকে
// soon — পাতা এখনো তৈরি হয়নি; menu তে "Soon" দেখায়, চাপা যায় না, footer এ আসে না
export const FIND_NAV = [
  { label: "Engineers & Construction", href: "/find-engineer", icon: HardHat },
  { label: "Pickup & Truck Rental", href: "/find-vehicle", icon: Truck },
  { label: "Find a Mistri", href: "/find-mistri", icon: Wrench },
];

export const TOLET_MENU = [
  { label: "House To-Let", text: "Flats, rooms, shops and offices for rent", href: "/to-let", icon: Home },
  { label: "Property Buy & Sell", text: "Land, flats, buildings and shops", href: "/buy-sell", icon: BadgeDollarSign },
];

export const EXPLORE_MENU = [
  {
    title: "Why join Grihox",
    links: [
      { label: "For house owners", href: "/for/house-owners", icon: Building2 },
      { label: "For market owners", href: "/for/market-owners", icon: Store },
      { label: "For shop owner samity", href: "/for/samity", icon: Landmark },
      { label: "For mistri", href: "/for/mistri", icon: Wrench },
      { label: "For pickup & truck owners", href: "/for/vehicle-owners", icon: Truck },
      { label: "For engineers & builders", href: "/for/engineers", icon: HardHat },
    ],
  },
  {
    title: "Plans & help",
    links: [
      { label: "Pricing", href: "/pricing", icon: Tag },
      { label: "Help Center", href: "/help", icon: LifeBuoy },
      { label: "Contact us", href: "/contact", icon: Headset },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Grihox", href: "/about", icon: Info },
      { label: "Privacy Policy", href: "/privacy", icon: ShieldCheck },
      { label: "Terms & Conditions", href: "/terms", icon: FileText },
      { label: "Refund Policy", href: "/refund", icon: ReceiptText },
    ],
  },
];

// footer — শুধু তৈরি পাতা
const ready = (links) => links.filter(({ soon }) => !soon);
export const FOOTER_COLUMNS = [
  { title: "Find", links: [...TOLET_MENU, ...FIND_NAV] },
  {
    title: "Join Grihox",
    links: [
      { label: "House or market owner", href: "/register?as=owner" },
      { label: "Mistri", href: "/mistri/join" },
      { label: "Pickup & truck owner", href: "/vehicle/join" },
      { label: "Engineer & builder", href: "/engineer/join" },
    ],
  },
  { title: "Why Grihox", links: ready(EXPLORE_MENU[0].links) },
  { title: "Plans & help", links: [...ready(EXPLORE_MENU[1].links), { label: "Sign In", href: "/login" }] },
  { title: "Company", links: ready(EXPLORE_MENU[2].links) },
].filter(({ links }) => links.length > 0);

export const isPathActive = (pathname, href) => pathname === href || pathname.startsWith(`${href}/`);
