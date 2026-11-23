"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Gift } from "lucide-react";
import { NavItem } from "@/components/layout/Sidebar";
import Logo from "@/components/ui/Logo";
import { cn } from "@/lib/cn";
import { isNavActive } from "@/lib/navigation";
import { useProviderPortal } from "@/components/provider/ProviderPortal";

// সেবাদাতার sidebar — বাড়িওয়ালার মতো একই চেহারা, শুধু নিজের portal এর menu
const ProviderSidebar = ({ isCollapsed }) => {
  const pathname = usePathname();
  const portal = useProviderPortal();

  return (
    <aside
      data-portal-sidebar
      className={cn(
        "fixed inset-y-0 left-0 isolate z-30 hidden flex-col gap-3 overflow-hidden bg-sidebar p-3 transition-[width] duration-200 md:flex",
        isCollapsed ? "w-20" : "w-68"
      )}
    >
      <Image src="/images/dashboard/sidenavbar.jpg" alt="" fill sizes="900px" className="-z-20 object-cover object-[72%_100%]" />
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-sidebar via-sidebar/80 to-sidebar/10" />

      <Link href={portal.base} aria-label="ড্যাশবোর্ডে যান" className={cn("flex w-fit flex-col gap-1.5 pt-2 pb-1", isCollapsed ? "self-center" : "px-2")}>
        <Logo light iconOnly={isCollapsed} />
        {!isCollapsed && <span className="w-fit rounded-full bg-sidebar-accent/20 px-2 py-0.5 text-xs font-semibold text-sidebar-foreground">{portal.portalLabel}</span>}
      </Link>

      <nav aria-label={`${portal.label} menu`} className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto [scrollbar-width:none]">
        {portal.nav.map((item) => (
          <NavItem key={item.href} {...item} isActive={isNavActive(pathname, item)} isCollapsed={isCollapsed} />
        ))}
      </nav>

      {!isCollapsed && (
        <div className="hidden items-center gap-3 rounded-2xl border border-sidebar-foreground/15 bg-sidebar/70 p-3.5 backdrop-blur-sm [@media(min-height:760px)]:flex">
          <Gift className="h-6 w-6 shrink-0 text-sidebar-accent" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-sm font-bold text-sidebar-foreground">এখন সম্পূর্ণ বিনামূল্যে</p>
            <p className="text-xs text-sidebar-foreground/85">দাম ঠিক হলে আগে থেকে জানানো হবে।</p>
          </div>
        </div>
      )}
    </aside>
  );
};

export default ProviderSidebar;
