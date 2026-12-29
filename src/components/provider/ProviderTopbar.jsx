"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, LogOut, PanelLeftClose, PanelLeftOpen, Settings, UserRound } from "lucide-react";
import { MistriAvatar } from "@/components/mistri/MistriCard";
import BusyToggle from "@/components/provider/BusyToggle";
import { useProviderPortal } from "@/components/provider/ProviderPortal";
import NotificationBell from "@/components/notification/NotificationBell";
import Logo from "@/components/ui/Logo";
import { cn } from "@/lib/cn";
import { portalText } from "@/lib/portals/portalText";

const itemClass = "flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 text-sm font-medium hover:bg-primary-soft";

// ছবিতে চাপলে — নাম, প্রোফাইল, সেটিংস, বের হন
const ProfileMenu = ({ profile, account, onLogout }) => {
  const portal = useProviderPortal();
  const text = portalText(portal.lang);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  // কোম্পানির ম্যানেজার — নিজের নাম, নিচে কোন কোম্পানির
  const isManager = profile.myRole === "manager";
  const name = isManager ? account?.name || profile.name : profile.name;

  useEffect(() => {
    if (!isOpen) return undefined;
    const close = (event) => !containerRef.current?.contains(event.target) && setIsOpen(false);
    const escape = (event) => event.key === "Escape" && setIsOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", escape);
    };
  }, [isOpen]);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-label="Account menu"
        data-portal-account-menu
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex min-h-11 items-center gap-2 rounded-xl p-1 text-left transition-colors hover:bg-primary-soft lg:pr-2"
      >
        <MistriAvatar photo={isManager ? null : profile.photo?.url} name={name} size="h-10 w-10 text-sm rounded-full!" />
        <span className="hidden max-w-36 min-w-0 lg:block">
          <span className="block truncate text-sm font-semibold">{name}</span>
          <span className="block truncate text-xs text-muted">{isManager ? `${profile.name} · ${text.manager}` : (portal.subtitleOf?.(profile) ?? portal.label)}</span>
        </span>
        <ChevronDown className={cn("hidden h-4 w-4 shrink-0 text-muted transition-transform lg:block", isOpen && "rotate-180")} aria-hidden="true" />
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 z-50 mt-2 w-64 rounded-2xl border border-border bg-surface p-1.5 shadow-card">
          <div className="border-b border-border px-3 py-2">
            <p className="text-sm font-semibold wrap-break-word">{name}</p>
            {isManager && <p className="text-xs wrap-break-word text-muted">{text.managerOf(profile.name)}</p>}
            <p className="text-xs wrap-break-word text-muted">{account?.email}</p>
          </div>
          {portal.nav.some(({ href }) => href === `${portal.base}/profile`) && (
            <Link href={`${portal.base}/profile`} onClick={() => setIsOpen(false)} className={itemClass}>
              <UserRound className="h-4 w-4" aria-hidden="true" />
              {text.myProfile}
            </Link>
          )}
          <Link href={`${portal.base}/settings`} onClick={() => setIsOpen(false)} className={itemClass}>
            <Settings className="h-4 w-4" aria-hidden="true" />
            {text.settings}
          </Link>
          <button type="button" onClick={onLogout} className={itemClass}>
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {text.logout}
          </button>
        </div>
      )}
    </div>
  );
};

// উপরের header — sidebar ছোট-বড়, পাতার নাম, কাজ নিচ্ছি/ব্যস্ত, নোটিশ, account
const ProviderTopbar = ({ profile, account, onLogout, isCollapsed, onToggleSidebar }) => {
  const portal = useProviderPortal();
  const pathname = usePathname();
  const text = portalText(portal.lang);
  const ToggleIcon = isCollapsed ? PanelLeftOpen : PanelLeftClose;
  // ভেতরের পাতা (যেমন /engineer/posts/abc) — যে menu এর ভেতরে, তার নাম
  const parent = portal.nav.filter(({ href }) => href !== portal.base && pathname.startsWith(`${href}/`)).sort((a, b) => b.href.length - a.href.length)[0];
  const pageTitle = portal.titles[pathname] ?? parent?.label ?? portal.label;

  return (
    <header className="sticky top-0 z-20 flex min-h-16 items-center justify-between gap-2 border-b border-border bg-surface px-4 py-2 md:px-6">
      <Link href={portal.base} aria-label={text.goHome} className="min-w-0 md:hidden">
        <Logo iconOnly />
      </Link>

      <div className="hidden min-w-0 items-center gap-2 md:flex">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!isCollapsed}
          className="-ml-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-primary-soft"
        >
          <ToggleIcon className="h-5 w-5" aria-hidden="true" />
        </button>
        <p data-portal-page-title className="truncate text-base font-bold">
          {pageTitle}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <BusyToggle isBusy={profile.isBusy} compact />
        <NotificationBell allHref={`${portal.base}/notifications`} />
        <ProfileMenu profile={profile} account={account} onLogout={onLogout} />
      </div>
    </header>
  );
};

export default ProviderTopbar;
