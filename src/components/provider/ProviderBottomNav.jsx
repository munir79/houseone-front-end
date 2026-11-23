"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Ellipsis } from "lucide-react";
import { cn } from "@/lib/cn";
import { useProviderPortal } from "@/components/provider/ProviderPortal";
import { isNavActive } from "@/lib/navigation";

// ফোনে নামগুলো ছোট — নিচের bar এ জায়গা কম

// ফোনের নিচের menu — বাড়িওয়ালার মতোই চেহারা
const ProviderBottomNav = () => {
  const pathname = usePathname();
  const portal = useProviderPortal();
  const more = { label: "আরও", href: `${portal.base}/more`, icon: Ellipsis };
  const isMainPage = portal.bottomNav.some((item) => isNavActive(pathname, item));

  return (
    <nav data-portal-bottom-nav aria-label={`${portal.label} menu`} className="fixed inset-x-0 bottom-0 z-30 flex border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
      {[...portal.bottomNav, more].map((item) => {
        const isActive = item === more ? !isMainPage : isNavActive(pathname, item);
        const Icon = item.icon;
        return (
          <Link key={item.href} href={item.href} aria-current={isActive ? "page" : undefined} className={cn("flex min-h-16 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-semibold", isActive ? "text-primary" : "text-muted")}>
            <span className={cn("flex h-7 w-12 items-center justify-center rounded-full", isActive && "bg-primary-soft")}>
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            {portal.shortNames[item.href] ?? item.label}
          </Link>
        );
      })}
    </nav>
  );
};

export default ProviderBottomNav;
