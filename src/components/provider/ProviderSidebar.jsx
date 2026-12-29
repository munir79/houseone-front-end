"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Crown, Gift } from "lucide-react";
import { BILLING_TEXT, billingStatus } from "@/components/billing/ProviderBuyBox";
import { useGetMyBillingQuery } from "@/redux/features/billing/billingApi";
import { NavItem } from "@/components/layout/Sidebar";
import Logo from "@/components/ui/Logo";
import { cn } from "@/lib/cn";
import { isNavActive } from "@/lib/navigation";
import { groupNav } from "@/lib/portals/navGroups";
import { useProviderPortal } from "@/components/provider/ProviderPortal";
import { portalText } from "@/lib/portals/portalText";

// সেবাদাতার sidebar — বাড়িওয়ালার মতো একই চেহারা, শুধু নিজের portal এর menu
const ProviderSidebar = ({ isCollapsed }) => {
  const pathname = usePathname();
  const portal = useProviderPortal();
  const text = portalText(portal.lang);
  // Payment চালু হলে নিচের card এ নিজের package — না হলে "এখন ফ্রি"
  const { data: billingData } = useGetMyBillingQuery();
  const billing = billingData?.data?.products?.find(({ product }) => product === portal.accountType);
  const lang = portal.lang ?? "bn";
  const planName = billing?.live ? BILLING_TEXT[lang].plans[billing.plan] : null;

  return (
    <aside
      data-portal-sidebar
      className={cn(
        "fixed inset-y-0 left-0 isolate z-30 hidden flex-col gap-3 overflow-hidden bg-sidebar p-3 transition-[width] duration-200 md:flex",
        isCollapsed ? "w-20" : "w-68"
      )}
    >
      <Image src="/images/dashboard/sidenavbar.jpg" alt="" fill sizes="900px" loading="eager" className="-z-20 object-cover object-[72%_100%]" />
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-sidebar via-sidebar/80 to-sidebar/10" />

      <Link href={portal.base} aria-label={text.goHome} className={cn("flex w-fit flex-col gap-1.5 pt-2 pb-1", isCollapsed ? "self-center" : "px-2")}>
        <Logo light iconOnly={isCollapsed} />
        {!isCollapsed && <span className="w-fit rounded-full bg-sidebar-accent/20 px-2 py-0.5 text-xs font-semibold text-sidebar-foreground">{portal.portalLabel}</span>}
      </Link>

      <nav aria-label={`${portal.label} menu`} className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto [scrollbar-width:none]">
        {groupNav(portal.nav, portal.lang).map(({ key, label, items }, index) => (
          <div key={key ?? "main"} data-nav-group={key ?? "main"} className="flex flex-col gap-0.5">
            {label &&
              (isCollapsed ? (
                <hr className="mx-3 my-2 border-sidebar-foreground/15" />
              ) : (
                <p className={cn("px-2.5 pb-1 text-[11px] font-semibold tracking-wide text-sidebar-foreground/60", index > 0 && "pt-3")}>{label}</p>
              ))}
            {items.map((item) => (
              <NavItem key={item.href} {...item} badge={portal.badges?.[item.badgeKey] ?? 0} isActive={isNavActive(pathname, item)} isCollapsed={isCollapsed} lang={portal.lang} />
            ))}
          </div>
        ))}
      </nav>

      {!isCollapsed && (
        planName ? (
          <Link href={`${portal.base}/plan`} data-sidebar-plan className="hidden items-center gap-3 rounded-2xl border border-sidebar-foreground/15 bg-sidebar/70 p-3.5 backdrop-blur-sm hover:bg-sidebar/90 [@media(min-height:880px)]:flex">
            <Crown className="h-6 w-6 shrink-0 text-sidebar-accent" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-sidebar-foreground">{planName}</p>
              <p data-sidebar-plan-text className="text-xs text-sidebar-foreground/85">
                {billingStatus(billing, lang)}
              </p>
            </div>
          </Link>
        ) : (
          <div className="hidden items-center gap-3 rounded-2xl border border-sidebar-foreground/15 bg-sidebar/70 p-3.5 backdrop-blur-sm [@media(min-height:880px)]:flex">
            <Gift className="h-6 w-6 shrink-0 text-sidebar-accent" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-sidebar-foreground">{text.freeTitle}</p>
              <p className="text-xs text-sidebar-foreground/85">{text.freeText}</p>
            </div>
          </div>
        )
      )}
    </aside>
  );
};

export default ProviderSidebar;
