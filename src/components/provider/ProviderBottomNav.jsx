"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Ellipsis } from "lucide-react";
import NavBadge, { badgeLabel } from "@/components/provider/NavBadge";
import { cn } from "@/lib/cn";
import { useProviderPortal } from "@/components/provider/ProviderPortal";
import { isNavActive } from "@/lib/navigation";
import { portalText } from "@/lib/portals/portalText";

// ফোনে নামগুলো ছোট — নিচের bar এ জায়গা কম

// ফোনের নিচের menu — বাড়িওয়ালার মতোই চেহারা
const ProviderBottomNav = () => {
  const pathname = usePathname();
  const portal = useProviderPortal();
  const more = { label: portalText(portal.lang).more, href: `${portal.base}/more`, icon: Ellipsis };
  const isMainPage = portal.bottomNav.some((item) => isNavActive(pathname, item));
  const countOf = (item) => (item === more ? portal.nav.filter((navItem) => !portal.bottomNav.includes(navItem)).reduce((sum, navItem) => sum + (portal.badges?.[navItem.badgeKey] ?? 0), 0) : portal.badges?.[item.badgeKey] ?? 0);

  return (
    <nav data-portal-bottom-nav aria-label={`${portal.label} menu`} className="fixed inset-x-0 bottom-0 z-30 flex border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
      {[...portal.bottomNav, more].map((item) => {
        const isActive = item === more ? !isMainPage : isNavActive(pathname, item);
        const Icon = item.icon;
        const count = countOf(item);
        return (
          <Link key={item.href} href={item.href} aria-current={isActive ? "page" : undefined} aria-label={count ? badgeLabel(portal.shortNames[item.href] ?? item.label, count, portal.lang) : undefined} className={cn("flex min-h-16 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-semibold", isActive ? "text-primary" : "text-muted")}>
            <span className={cn("relative flex h-7 w-12 items-center justify-center rounded-full", isActive && "bg-primary-soft")}>
              <Icon className="h-5 w-5" aria-hidden="true" />
              <NavBadge count={count} lang={portal.lang} className="absolute -top-1.5 right-0.5" />
            </span>
            {portal.shortNames[item.href] ?? item.label}
          </Link>
        );
      })}
    </nav>
  );
};

export default ProviderBottomNav;
