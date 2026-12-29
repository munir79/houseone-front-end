import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Building2, Gauge, HardHat, Link2, Sparkles, Wrench } from "lucide-react";
import { Reveal, Stagger, StaggerItem } from "@/components/home/Motion";

// Grihox এর তিনটা খাত — কী করে, ভেতরে কোন সেবা (চাপলে সেই পাতা)
const PILLARS = [
  {
    icon: Building2,
    bn: "আবাসন ব্যবস্থাপনা",
    en: "Housing management",
    image: "/images/home/hero.jpg",
    text: "বাড়ি, মার্কেট আর সমিতির ভাড়া, বিল ও হিসাব — আর বাসা খোঁজা থেকে কেনা-বেচা।",
    items: [
      ["বাড়ি ও মার্কেট", "/for/house-owners"],
      ["সমিতি", "/for/samity"],
      ["To-Let", "/to-let"],
      ["কেনা-বেচা", "/buy-sell"],
    ],
  },
  {
    icon: HardHat,
    bn: "নির্মাণশিল্প",
    en: "Construction",
    image: "/images/find/find-engineer-towers.jpg",
    text: "যাচাই করা ডেভেলপার, ঠিকাদার, আর্কিটেক্ট আর ইঞ্জিনিয়ার — কাজ দেখে বেছে নিন।",
    items: [
      ["ডেভেলপার", "/find-engineer"],
      ["আর্কিটেক্ট", "/find-engineer"],
      ["Interior", "/find-engineer"],
      ["প্রকল্প পোস্ট", "/booking/build/new"],
    ],
  },
  {
    icon: Wrench,
    bn: "দৈনন্দিন সেবা",
    en: "Everyday services",
    image: "/images/home/why-mistri.jpg",
    text: "কাছের মিস্ত্রি আর পিকআপ-ট্রাক — সরাসরি কল, কোনো কমিশন নেই।",
    items: [
      ["মিস্ত্রি", "/find-mistri"],
      ["পিকআপ ও ট্রাক", "/find-vehicle"],
      ["বাসা বদল", "/find-vehicle"],
    ],
  },
];

const VALUES = [
  { icon: Sparkles, bn: "সহজ", en: "Simple", text: "এক account, এক জায়গায় সব সেবা" },
  { icon: Gauge, bn: "দক্ষ", en: "Efficient", text: "হিসাব, বিল আর খোঁজা — নিজে থেকেই" },
  { icon: Link2, bn: "সংযুক্ত", en: "Connected", text: "মালিক, গ্রাহক আর সেবাদাতা এক সূত্রে" },
];

// বক্তব্যের ভেতরে খাতের নাম — উজ্জ্বল দাগে
const Mark = ({ children }) => <span className="relative inline-block bg-linear-to-t from-accent/45 from-[35%] to-transparent to-[35%] px-0.5 text-primary">{children}</span>;

// home — Grihox এর লক্ষ্য: বড় বক্তব্য, তিন খাত এক সংযোগে, তিন মূল কথা
const Objective = () => (
  <section id="objective" data-home-objective className="relative isolate scroll-mt-20 overflow-hidden bg-linear-to-b from-primary-soft via-surface to-primary-soft py-16 md:py-24">
    <div aria-hidden="true" className="bg-dots absolute inset-0 -z-10 opacity-60" />
    <div aria-hidden="true" className="absolute -top-24 -left-24 -z-10 h-96 w-96 rounded-full bg-accent/25 blur-3xl" />
    <div aria-hidden="true" className="absolute -right-24 bottom-10 -z-10 h-96 w-96 rounded-full bg-accent/20 blur-3xl" />

    <div className="mx-auto flex max-w-6xl flex-col gap-14 px-4 md:px-6">
      {/* বক্তব্য */}
      <Reveal className="mx-auto flex max-w-4xl flex-col items-center gap-5 text-center">
        <p className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-surface px-4 py-1.5 text-sm font-semibold text-primary shadow-card">
          <span className="h-2 w-2 rounded-full bg-accent-strong" aria-hidden="true" />
          আমাদের লক্ষ্য · Our objective
        </p>
        <p data-objective-text className="text-2xl leading-[1.55] font-bold tracking-tight text-foreground sm:text-3xl md:text-[2.1rem]">
          Grihox একটি সমন্বিত প্রযুক্তিনির্ভর প্ল্যাটফর্ম, যার লক্ষ্য বাংলাদেশের <Mark>আবাসন ব্যবস্থাপনা</Mark>, <Mark>নির্মাণশিল্প</Mark> এবং <Mark>দৈনন্দিন সেবাখাত</Mark>কে ডিজিটাল রূপান্তরের মাধ্যমে আরও সহজ, দক্ষ ও সংযুক্ত করা।
        </p>
        <p className="max-w-3xl text-base leading-relaxed text-muted sm:text-lg">এসব খাতের প্রয়োজনীয় সেবা ও কার্যক্রমকে একটি প্ল্যাটফর্মে সংযুক্ত করে ব্যবহারকারীদের জন্য সমন্বিত ডিজিটাল সেবা নিশ্চিত করা।</p>
        <p className="max-w-3xl text-sm text-muted/80 italic">Grihox is an integrated technology platform making Bangladesh&apos;s housing management, construction and everyday services simpler, more efficient and connected.</p>
      </Reveal>

      {/* তিন খাত — পুরো card জুড়ে খাতের ছবি; mouse রাখলে উঠে আসে, ছবি বড় হয়, ধারে সবুজ আলো */}
      <Stagger data-objective-pillars className="grid gap-5 md:grid-cols-3">
        {PILLARS.map(({ icon: Icon, bn, en, text, image, items }, index) => (
          <StaggerItem key={en} data-pillar={en} className="group relative isolate flex min-h-[26rem] flex-col justify-between overflow-hidden rounded-3xl bg-sidebar p-6 shadow-2xl ring-1 ring-sidebar-foreground/10 transition duration-300 hover:-translate-y-1.5 hover:ring-sidebar-accent/60 hover:shadow-[0_24px_60px_-12px_rgb(94_233_160/0.4)]">
            <Image src={image} alt="" fill sizes="(min-width: 768px) 380px, 100vw" className="-z-20 object-cover transition-transform duration-700 group-hover:scale-110" />
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-sidebar via-sidebar/85 to-sidebar/25" />
            <div className="flex items-start justify-between gap-3">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-sidebar-foreground/20 bg-sidebar-foreground/10 text-sidebar-accent backdrop-blur-md transition-colors group-hover:bg-accent group-hover:text-accent-foreground">
                <Icon className="h-7 w-7" aria-hidden="true" />
              </span>
              <span aria-hidden="true" className="text-5xl leading-none font-bold text-sidebar-foreground/15 tabular-nums transition-colors group-hover:text-sidebar-accent/50">
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>
            <div className="flex flex-col gap-3">
              <div>
                <p className="text-xs font-semibold tracking-widest text-sidebar-accent uppercase">{en}</p>
                <h3 className="mt-1 text-2xl font-bold text-sidebar-foreground">{bn}</h3>
              </div>
              <p className="text-sm leading-relaxed text-sidebar-foreground/80">{text}</p>
              <ul className="flex flex-wrap gap-2 border-t border-sidebar-foreground/15 pt-4">
                {items.map(([label, href]) => (
                  <li key={label}>
                    <Link href={href} className="inline-flex min-h-9 items-center gap-1 rounded-full border border-sidebar-foreground/20 bg-sidebar-foreground/10 px-3 text-xs font-semibold text-sidebar-foreground backdrop-blur-md transition-colors hover:border-sidebar-accent hover:bg-sidebar-accent hover:text-sidebar">
                      {label}
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </StaggerItem>
        ))}
      </Stagger>

      {/* তিন মূল কথা */}
      <Reveal>
        <ul data-objective-values className="grid overflow-hidden rounded-3xl bg-linear-to-br from-sidebar to-sidebar-end text-sidebar-foreground shadow-2xl sm:grid-cols-3">
          {VALUES.map(({ icon: Icon, bn, en, text }, index) => (
            <li key={en} className={`flex items-center gap-4 p-6 ${index > 0 ? "border-t border-sidebar-foreground/10 sm:border-t-0 sm:border-l" : ""}`}>
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sidebar-accent/15 text-sidebar-accent">
                <Icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="flex items-baseline gap-2">
                  <span className="text-xl font-bold">{bn}</span>
                  <span className="text-xs font-semibold tracking-widest text-sidebar-accent uppercase">{en}</span>
                </p>
                <p className="text-sm text-sidebar-foreground/75">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </Reveal>
    </div>
  </section>
);

export default Objective;
