"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BadgeCheck, CreditCard, Flag, KeyRound, LayoutDashboard, LifeBuoy, LogOut, Menu, ScrollText, ShieldCheck, Users, Wrench, X } from "lucide-react";
import Logo from "@/components/ui/Logo";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { clearStaffToken, getStaffToken } from "@/lib/staffStorage";
import { useGetStaffMeQuery, useGetStaffReportCountQuery, useGetStaffTicketCountQuery, useGetStaffVerificationCountQuery } from "@/redux/api/staffApi";

// দলের menu — module তৈরি হলে soon সরে যায়
const NAV = [
  { label: "Overview", href: "/system-access", icon: LayoutDashboard, exact: true },
  { label: "Support tickets", href: "/system-access/tickets", icon: LifeBuoy, badgeKey: "tickets" },
  { label: "Reports", href: "/system-access/reports", icon: Flag, badgeKey: "reports" },
  { label: "Verification", href: "/system-access/verification", icon: BadgeCheck, badgeKey: "verification" },
  { label: "Billing", href: "/system-access/billing", icon: CreditCard },
  { label: "Users", href: "/system-access/users", icon: Users },
  { label: "Work types", href: "/system-access/work-types", icon: Wrench, superOnly: true },
  { label: "Activity log", href: "/system-access/log", icon: ScrollText, superOnly: true },
  { label: "My account", href: "/system-access/account", icon: KeyRound },
];

const ROLE_LABELS = { super: "Super admin", support: "Support" };

// Server এ token নেই — hydration এর পরে browser থেকে
const noSubscribe = () => () => {};

// badges — menu র লাল সংখ্যা (যেমন অপেক্ষার ticket); superOnly পাতা support দেখেন না
const NavLinks = ({ pathname, onPick, badges = {}, isSuper = false }) => (
  <nav className="flex flex-col gap-1">
    {NAV.filter(({ superOnly }) => isSuper || !superOnly).map(({ label, href, icon: Icon, exact, soon, badgeKey }) => {
      const isActive = exact ? pathname === href : pathname.startsWith(href);
      const classes = "flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold";
      if (soon) {
        return (
          <span key={href} aria-disabled="true" className={cn(classes, "cursor-not-allowed text-sidebar-foreground/45")}>
            <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="flex-1">{label}</span>
            <span className="rounded-full bg-sidebar-foreground/10 px-2 py-0.5 text-[11px]">Soon</span>
          </span>
        );
      }
      return (
        <Link key={href} href={href} onClick={onPick} aria-current={isActive ? "page" : undefined} className={cn(classes, "text-sidebar-foreground transition-colors", isActive ? "bg-linear-to-r from-sidebar-accent/30 to-sidebar-accent/10 ring-1 ring-sidebar-accent/50" : "hover:bg-sidebar-foreground/10")}>
          <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="flex-1">{label}</span>
          {badges[badgeKey] > 0 && (
            <span data-nav-badge={badgeKey} className="rounded-full bg-danger px-2 py-0.5 text-[11px] font-bold text-primary-foreground tabular-nums">
              {badges[badgeKey] > 99 ? "99+" : badges[badgeKey]}
            </span>
          )}
        </Link>
      );
    })}
  </nav>
);

// দলের পাতার কাঠামো — token না থাকলে login এ; বাঁয়ে menu, উপরে নাম আর sign out
const StaffShell = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  const token = useSyncExternalStore(noSubscribe, getStaffToken, () => undefined);
  const { data, isLoading } = useGetStaffMeQuery(undefined, { skip: !token });
  // অপেক্ষার ticket — এক মিনিট পরপর নতুন করে
  const { data: ticketCount } = useGetStaffTicketCountQuery(undefined, { skip: !token, pollingInterval: 60000 });
  const { data: reportCount } = useGetStaffReportCountQuery(undefined, { skip: !token, pollingInterval: 60000 });
  const { data: verifyCount } = useGetStaffVerificationCountQuery(undefined, { skip: !token, pollingInterval: 60000 });
  const badges = { tickets: ticketCount?.data?.waiting ?? 0, reports: reportCount?.data?.total ?? 0, verification: verifyCount?.data?.waiting ?? 0 };
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const staff = data?.data;

  useEffect(() => {
    if (token === null) router.replace("/system-access/login");
  }, [token, router]);

  const signOut = () => {
    clearStaffToken();
    window.location.replace("/system-access/login");
  };

  if (!token || isLoading || !staff) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-canvas">
        <Skeleton className="h-10 w-48 rounded-xl" />
      </div>
    );
  }

  return (
    <div data-staff-shell className="min-h-dvh bg-canvas">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col gap-6 bg-linear-to-b from-sidebar to-sidebar-end p-4 lg:flex">
        <div className="flex flex-col gap-2 px-1 pt-2">
          <Logo light />
          <p className="inline-flex w-fit items-center gap-1.5 rounded-full bg-sidebar-foreground/10 px-2.5 py-1 text-xs font-semibold text-sidebar-accent">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            System access
          </p>
        </div>
        <NavLinks pathname={pathname} badges={badges} isSuper={staff?.staffRole === "super"} />
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-border bg-surface/95 px-4 py-3 backdrop-blur md:px-6">
          <button type="button" className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-primary-soft lg:hidden" aria-label="Open menu" onClick={() => setIsMenuOpen(true)}>
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <p className="hidden text-sm font-semibold text-muted lg:block">Grihox team</p>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p data-staff-name className="text-sm font-bold">{staff.name}</p>
              <p className="text-xs text-muted">{ROLE_LABELS[staff.staffRole] ?? staff.staffRole}</p>
            </div>
            <button type="button" onClick={signOut} data-staff-signout className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-primary-soft px-3 text-sm font-semibold text-primary hover:bg-border">
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign out
            </button>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl px-4 py-6 md:px-6 md:py-8">{children}</main>
      </div>

      {isMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-foreground/45" onClick={() => setIsMenuOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-72 flex-col gap-6 bg-linear-to-b from-sidebar to-sidebar-end p-4">
            <div className="flex items-center justify-between">
              <Logo light />
              <button type="button" aria-label="Close menu" onClick={() => setIsMenuOpen(false)} className="flex h-10 w-10 items-center justify-center rounded-lg text-sidebar-foreground hover:bg-sidebar-foreground/10">
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <NavLinks pathname={pathname} badges={badges} isSuper={staff?.staffRole === "super"} onPick={() => setIsMenuOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
};

export default StaffShell;
