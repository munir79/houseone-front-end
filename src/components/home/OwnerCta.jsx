"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Building2, Check } from "lucide-react";
import { cn } from "@/lib/cn";

const OWNER_REASONS = ["Every flat, tenant and rent in one place", "All bills in one tap, receipts on WhatsApp", "Free To-Let and Buy & Sell posts", "80 days free — no card needed"];

// চোখে পড়ার মতো যোগ দেওয়ার button — আলো ঘুরে জ্বলে; mouse রাখলে বা focus এ কেন যোগ দেবেন তার ছোট বাক্স
// home এ "I own a house or market"; why-join পাতায় নিজের লেখা আর কারণ
// filled — উজ্জ্বল সবুজ (পাতার মূল button); নইলে গাঢ় কাচের মতো
// icon — তৈরি করা icon (<Store />); server পাতা থেকে function পাঠানো যায় না
// placement — বাক্স button এর নিচে (bottom) না উপরে (top)
export const JoinCta = ({ label, href, icon, tipTitle, reasons, filled = false, dataKey = "owner-cta", placement = "bottom" }) => {
  const isTop = placement === "top";
  const tipId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const hasTip = Boolean(reasons?.length);
  return (
    <div className="relative w-full sm:w-auto" onMouseEnter={() => setIsOpen(true)} onMouseLeave={() => setIsOpen(false)}>
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-1 rounded-2xl bg-sidebar-accent/40 blur-md"
        animate={{ opacity: [0.25, 0.7, 0.25], scale: [0.98, 1.03, 0.98] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.span whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} className="relative block">
        <Link
          href={href}
          data-owner-cta={dataKey === "owner-cta" ? "" : undefined}
          data-join-cta={dataKey}
          aria-describedby={hasTip ? tipId : undefined}
          onFocus={() => setIsOpen(true)}
          onBlur={() => setIsOpen(false)}
          className={cn(
            "relative inline-flex min-h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-xl px-5 text-base font-semibold transition-colors sm:w-auto",
            filled ? "bg-linear-to-r from-accent to-accent-strong text-accent-foreground hover:opacity-95" : "border border-sidebar-accent/60 bg-sidebar/60 text-sidebar-foreground backdrop-blur hover:bg-sidebar/80"
          )}
        >
          {/* উপর দিয়ে আলোর রেখা */}
          <motion.span
            aria-hidden="true"
            className={cn("absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-linear-to-r from-transparent to-transparent", filled ? "via-sidebar-foreground/45" : "via-sidebar-foreground/25")}
            animate={{ x: ["0%", "420%"] }}
            transition={{ duration: 2.8, repeat: Infinity, repeatDelay: 1.4, ease: "easeInOut" }}
          />
          <span className={cn("relative flex [&_svg]:h-4 [&_svg]:w-4", filled ? "text-accent-foreground" : "text-sidebar-accent")} aria-hidden="true">
            {icon ?? <Building2 />}
          </span>
          <span className="relative">{label}</span>
        </Link>
      </motion.span>
      <AnimatePresence>
        {hasTip && isOpen && (
          <motion.div
            id={tipId}
            role="tooltip"
            data-owner-tip
            initial={{ opacity: 0, y: isTop ? -8 : 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: isTop ? -6 : 6, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            className={cn("absolute left-0 z-30 w-72 rounded-2xl border border-border bg-surface p-4 text-left text-foreground shadow-2xl", isTop ? "bottom-full mb-3" : "top-full mt-3")}
          >
            <span aria-hidden="true" className={cn("absolute left-8 h-3 w-3 rotate-45 bg-surface", isTop ? "-bottom-1.5 border-r border-b border-border" : "-top-1.5 border-t border-l border-border")} />
            <p className="text-sm font-bold">{tipTitle}</p>
            <ul className="mt-2 flex flex-col gap-1.5">
              {reasons.map((reason) => (
                <li key={reason} className="flex items-start gap-2 text-sm text-muted">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  {reason}
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// home hero র "I own a house or market" — বাক্স উপরে
const OwnerCta = () => <JoinCta label="I own a house or market" href="/register?as=owner" tipTitle="Why join as an owner?" reasons={OWNER_REASONS} placement="top" />;

export default OwnerCta;
