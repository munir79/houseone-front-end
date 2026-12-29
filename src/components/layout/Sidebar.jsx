"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, Building2, Crown, Headset, Lock } from "lucide-react";
import Logo from "@/components/ui/Logo";
import NavBadge, { badgeLabel } from "@/components/provider/NavBadge";
import { cn } from "@/lib/cn";
import { useWorkspace } from "@/hooks/useWorkspace";
import { useGetMyBillingQuery } from "@/redux/features/billing/billingApi";
import { dashboardItem, hasMembersOf, isNavActive, isSharedProperty, outsideNav, propertyNav, propertyPath, samityNav } from "@/lib/navigation";

// মিস্ত্রির sidebar ও একই ঘর ব্যবহার করে
// badge — লাল সংখ্যা (সেবাদাতার portal এ নতুন কাজ বা খবর)
// lang — সেবাদাতার portal এর ভাষা ("en" হলে English সংখ্যা); locked — Free package এ বন্ধ পাতা (চাপা যায়, ভিতরে upgrade)
export const NavItem = ({ label, href, icon: Icon, soon, isActive, isCollapsed, badge = 0, lang, locked = false }) => {
  const classes = cn(
    "flex min-h-11 items-center gap-2.5 rounded-xl text-sm font-semibold text-sidebar-foreground",
    isCollapsed ? "justify-center" : "px-2.5"
  );

  // তৈরি না হওয়া Menu — চাপা যায় না, যাতে কেউ খালি Page এ না যায়
  if (soon) {
    return (
      <div
        aria-disabled="true"
        title={isCollapsed ? `${label} (coming soon)` : undefined}
        className={cn(classes, "cursor-not-allowed text-sidebar-foreground/60")}
      >
        <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
        {isCollapsed ? (
          <span className="sr-only">{label}</span>
        ) : (
          <>
            <span className="min-w-0 flex-1 truncate">{label}</span>
            <span className="shrink-0 text-xs font-medium">Soon</span>
          </>
        )}
      </div>
    );
  }

  return (
    <Link
      href={href}
      title={isCollapsed ? badgeLabel(label, badge, lang) : undefined}
      aria-label={isCollapsed || badge ? badgeLabel(label, badge, lang) : undefined}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        classes,
        "transition-colors",
        isActive ? "bg-linear-to-r from-sidebar-accent/30 to-sidebar-accent/10 ring-1 ring-sidebar-accent/50" : "hover:bg-sidebar-foreground/10"
      )}
    >
      <span className="relative shrink-0">
        <Icon className="h-5 w-5" aria-hidden="true" />
        {isCollapsed && <NavBadge count={badge} dot lang={lang} className="absolute -top-1 -right-1" />}
      </span>
      {!isCollapsed && (
        <>
          <span className="min-w-0 flex-1 truncate">{label}</span>
          {locked && <Lock data-nav-locked className="h-3.5 w-3.5 shrink-0 text-sidebar-foreground/60" aria-label="Pro" />}
          <NavBadge count={badge} lang={lang} />
        </>
      )}
    </Link>
  );
};

// ভেতরে submenu থাকা menu (কেনা-বেচা) — ছোট sidebar এ শুধু মূল menu
const NavGroup = ({ item, pathname, isCollapsed }) => (
  <div data-nav-group={item.href}>
    <NavItem {...item} isActive={isNavActive(pathname, item)} isCollapsed={isCollapsed} />
    {!isCollapsed && (
      <div className="mt-0.5 ml-5 flex flex-col gap-0.5 border-l border-sidebar-foreground/15 pl-2">
        {item.children.map((child) => {
          const isActive = isNavActive(pathname, child);
          return (
            <Link key={child.href} href={child.href} aria-current={isActive ? "page" : undefined} className={cn("flex min-h-9 items-center gap-2 rounded-lg px-2 text-sm font-medium text-sidebar-foreground/85 transition-colors hover:bg-sidebar-foreground/10", isActive && "bg-sidebar-foreground/10 font-semibold text-sidebar-foreground")}>
              <child.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{child.label}</span>
            </Link>
          );
        })}
      </div>
    )}
  </div>
);

// একটা সম্পদের ভেতরে — কোন সম্পদ, আর অন্যটায় সরাসরি যাওয়া
const WorkspaceHeader = ({ property, houses, isSingle, isCollapsed, world }) => {
  const router = useRouter();
  const listHref = world === "market" ? "/markets" : "/properties";
  if (isCollapsed) {
    return (
      <Link href={isSingle ? propertyPath(property._id) : listHref} title={isSingle ? property.name : "সব সম্পদ"} aria-label={isSingle ? property.name : "সব সম্পদ"} className="flex min-h-11 items-center justify-center rounded-xl text-sidebar-foreground hover:bg-sidebar-foreground/10">
        {isSingle ? <Building2 className="h-5 w-5" aria-hidden="true" /> : <ArrowLeft className="h-5 w-5" aria-hidden="true" />}
      </Link>
    );
  }
  return (
    <div data-workspace-header className="flex flex-col gap-1.5 px-1">
      {!isSingle && (
        <Link href={listHref} className="inline-flex min-h-9 w-fit items-center gap-1 px-1.5 text-xs font-semibold text-sidebar-foreground/80 hover:text-sidebar-foreground">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          সব সম্পদ
        </Link>
      )}
      {houses.length > 1 ? (
        <label className="flex min-h-11 items-center gap-2 rounded-xl border border-sidebar-foreground/20 bg-sidebar-foreground/10 px-2.5">
          <Building2 className="h-5 w-5 shrink-0 text-sidebar-accent" aria-hidden="true" />
          <span className="sr-only">সম্পদ বদলান</span>
          <select data-workspace-switch value={property._id} onChange={(e) => router.push(propertyPath(e.target.value))} className="min-w-0 flex-1 truncate bg-transparent text-sm font-bold text-sidebar-foreground outline-none [&>option]:text-foreground">
            {houses.map(({ _id, name }) => (
              <option key={_id} value={_id}>
                {name}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <p className="flex min-h-11 items-center gap-2 rounded-xl bg-sidebar-foreground/10 px-2.5 text-sm font-bold text-sidebar-foreground">
          <Building2 className="h-5 w-5 shrink-0 text-sidebar-accent" aria-hidden="true" />
          <span className="truncate">{property.name}</span>
        </p>
      )}
    </div>
  );
};

// sidebar এর ছোট লেখা — এখনকার জগতের (বাড়ি বা মার্কেট) package আর কত দিন বাকি
const PLAN_NAMES = { trial: "Free Trial", free: "Free", pro: "Pro" };
const usePlanLine = (world) => {
  const { data } = useGetMyBillingQuery();
  const billing = data?.data;
  if (!billing?.live) return "Every feature is free for now.";
  const view = billing.products.find(({ product }) => product === (world === "market" ? "market" : "house"));
  if (!view) return "See your plan and payments.";
  if (view.plan === "free") return "Free plan · upgrade for more";
  return `${PLAN_NAMES[view.plan]}${view.daysLeft !== null && view.daysLeft !== undefined ? ` · ${view.daysLeft} days left` : ""}`;
};

const Sidebar = ({ isCollapsed }) => {
  const pathname = usePathname();
  const { workspaceId, property, houses, me, isSingle, hasShared, hasGranted, world, samityId } = useWorkspace();
  const home = dashboardItem(world);
  const planLine = usePlanLine(world);
  const items = samityId
    ? samityNav(samityId)
    : workspaceId
    ? propertyNav(workspaceId, { kind: property?.kind, isShared: isSharedProperty(property), isMain: !!me && property?.owner === me, myAccess: property?.myAccess, hasMembers: hasMembersOf(property) })
    : outsideNav({ world, hasShared, hasGranted });

  const renderItems = (list) =>
    list.map((item) => (item.children ? <NavGroup key={item.href} item={item} pathname={pathname} isCollapsed={isCollapsed} /> : <NavItem key={item.href} {...item} isActive={isNavActive(pathname, item)} isCollapsed={isCollapsed} />));

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 isolate z-30 hidden flex-col gap-3 overflow-hidden bg-sidebar p-3 transition-[width] duration-200 md:flex",
        isCollapsed ? "w-20" : "w-68"
      )}
    >
      <Image src="/images/dashboard/sidenavbar.jpg" alt="" fill sizes="900px" loading="eager" className="-z-20 object-cover object-[72%_100%]" />
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-sidebar via-sidebar/80 to-sidebar/10" />

      <Link href={home.href} aria-label="Go to dashboard" className={cn("w-fit pt-2 pb-1", isCollapsed ? "self-center" : "px-2")}>
        <Logo showTagline light iconOnly={isCollapsed} />
      </Link>

      {/* ছোট Screen এ Menu নিজেই Scroll হয় */}
      <nav className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto [scrollbar-width:none]">
        {workspaceId && property && (
          <>
            {/* সম্পদের ভেতরেও Dashboard এ ফেরা সবসময় এক চাপে */}
            <NavItem {...home} isActive={isNavActive(pathname, home)} isCollapsed={isCollapsed} />
            <hr className="my-2 border-sidebar-foreground/10" />
            <WorkspaceHeader property={property} houses={houses} isSingle={isSingle} isCollapsed={isCollapsed} world={world} />
            <hr className="my-2 border-sidebar-foreground/10" />
          </>
        )}
        {renderItems(items)}
      </nav>

      {!isCollapsed && (
        <>
          <Link href="/plan" data-sidebar-plan className="hidden rounded-2xl border border-sidebar-foreground/15 bg-sidebar/70 p-3.5 backdrop-blur-sm hover:bg-sidebar/90 [@media(min-height:760px)]:block">
            <p className="flex items-center gap-2 text-base font-bold text-sidebar-foreground">
              <Crown className="h-4 w-4 text-sidebar-accent" aria-hidden="true" />
              My Plan
            </p>
            <p data-sidebar-plan-text className="mt-0.5 text-sm text-sidebar-foreground/85">
              {planLine}
            </p>
            <p className="mt-2.5 rounded-xl bg-linear-to-r from-accent to-accent-strong px-3 py-2 text-center text-sm font-bold text-accent-foreground">See my plan</p>
          </Link>

          <Link href="/support" data-sidebar-help className="hidden items-center gap-3 rounded-2xl bg-sidebar/70 p-3 backdrop-blur-sm hover:bg-sidebar/90 [@media(min-height:900px)]:flex">
            <Headset className="h-6 w-6 shrink-0 text-sidebar-accent" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-sidebar-foreground">Need help?</p>
              <p className="text-xs text-sidebar-foreground/85">Search answers or report a problem.</p>
            </div>
          </Link>
        </>
      )}
    </aside>
  );
};

export default Sidebar;
