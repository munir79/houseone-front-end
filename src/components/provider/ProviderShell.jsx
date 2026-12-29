"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { LogOut, WifiOff } from "lucide-react";
import ProviderBadges from "@/components/provider/ProviderBadges";
import ProviderBottomNav from "@/components/provider/ProviderBottomNav";
import { ProviderPortalProvider } from "@/components/provider/ProviderPortal";
import ProviderSidebar from "@/components/provider/ProviderSidebar";
import ProviderTopbar from "@/components/provider/ProviderTopbar";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import Logo from "@/components/ui/Logo";
import Skeleton from "@/components/ui/Skeleton";
import { useAuthToken } from "@/hooks/useAuthToken";
import { useSidebarCollapsed } from "@/hooks/useSidebarCollapsed";
import { clearAuth, getToken } from "@/lib/authStorage";
import { cn } from "@/lib/cn";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { isNavActive } from "@/lib/navigation";
import { rememberOwnCode } from "@/lib/ownProfile";
import { HOME_OF } from "@/lib/portals";
import { portalText } from "@/lib/portals/portalText";
import { apiSlice } from "@/redux/api/apiSlice";
import { useGetMyProfileQuery } from "@/redux/features/auth/authApi";
import SocketProvider from "@/socket/SocketProvider";

// portal এর ছোট চিহ্ন — "🔧 মিস্ত্রি", "🚚 গাড়িওয়ালা"
export const PortalBadge = ({ portal }) => {
  const Icon = portal.icon;
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary">
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {portal.label}
    </span>
  );
};

// সেবাদাতার portal — বাড়িওয়ালার menu বা toggle নেই; চেহারা বাড়িওয়ালার dashboard এর মতো
// portal — lib/portals এর config (মিস্ত্রি বা গাড়িওয়ালা)
const ProviderShell = ({ portal, children }) => {
  const router = useRouter();
  const pathname = usePathname();
  const text = portalText(portal.lang);
  const dispatch = useDispatch();
  const token = useAuthToken();
  const { data: account, error, refetch } = useGetMyProfileQuery(undefined, { skip: !token });
  const isOwnType = account?.data?.accountType === portal.accountType;
  const { data: mine, isLoading: isProfileLoading, isFetching } = portal.useProfile(undefined, { skip: !isOwnType });
  const profile = mine?.data;
  // নিজের public পাতা দেখলে গোনা না হয়
  useEffect(() => {
    if (profile?.code) rememberOwnCode(profile.code);
  }, [profile?.code]);
  const isSetup = pathname === `${portal.base}/setup`;
  const { isCollapsed, toggleSidebar } = useSidebarCollapsed();
  // সেভের পরে নতুন তথ্য আসার আগে পুরনো "প্রোফাইল নেই" দেখে setup এ ফেরত পাঠায় না
  const needsSetup = isOwnType && !isProfileLoading && !isFetching && mine && !profile;
  // menu এর লাল সংখ্যা — প্রোফাইল থাকলে; প্রতি ২ মিনিটে আর নোটিশ এলে নতুন করে
  const { data: badgeData, refetch: refetchBadges } = portal.useBadges(undefined, { skip: !profile, pollingInterval: 120000 });
  const badges = badgeData?.data;
  // কার কোন menu — গাড়িওয়ালা কোম্পানির ম্যানেজার মালিকের সব পাতা দেখেন না
  const shown = useMemo(() => {
    const withBadges = { ...portal, badges: badges ?? {} };
    if (!profile || !portal.navFor) return withBadges;
    const nav = portal.navFor(profile);
    return { ...withBadges, nav, bottomNav: portal.bottomNav.filter((item) => nav.includes(item)) };
  }, [portal, profile, badges]);
  // menu এ নেই এমন পাতা — href ধরে মেলানো (🔒 লাগানো menu নতুন object হলেও পাতা খোলে)
  const isBlocked = Boolean(profile) && shown.nav !== portal.nav && portal.nav.some((item) => !shown.nav.some(({ href }) => href === item.href) && isNavActive(pathname, item));

  useEffect(() => {
    if (!getToken()) router.replace(`${portal.base}/login`);
  }, [router, portal.base]);

  // মালিকের account এখানে নয়
  useEffect(() => {
    if (account && !isOwnType) router.replace(HOME_OF[account.data?.accountType] ?? "/dashboard");
  }, [account, isOwnType, router]);

  useEffect(() => {
    if (needsSetup && !isSetup) router.replace(`${portal.base}/setup`);
  }, [needsSetup, isSetup, router, portal.base]);

  useEffect(() => {
    if (isBlocked) router.replace(portal.base);
  }, [isBlocked, router, portal.base]);

  const handleLogout = () => {
    clearAuth();
    dispatch(apiSlice.util.resetApiState());
    router.replace(`${portal.base}/login`);
  };

  if (error && !account) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <EmptyState icon={WifiOff} title={text.accountError} description={getErrorMessage(error)} action={<Button onClick={refetch}>{text.retry}</Button>} />
      </div>
    );
  }

  if (!token || !isOwnType || isProfileLoading || !mine || (needsSetup && !isSetup) || (!profile && !isSetup) || isBlocked) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-4">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  // প্রথমবার প্রোফাইল চালু — sidebar ছাড়া, মনোযোগ শুধু ফর্মে
  if (isSetup) {
    return (
      <ProviderPortalProvider portal={portal}>
        <div className="min-h-screen bg-canvas">
          <header className="sticky top-0 z-30 border-b border-border bg-surface">
            <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
              <Link href={portal.base} className="flex items-center gap-2" aria-label={`Grihox ${portal.label}`}>
                <Logo />
                <PortalBadge portal={portal} />
              </Link>
              <Button size="sm" variant="ghost" onClick={handleLogout} aria-label="Logout">
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">{text.logout}</span>
              </Button>
            </div>
          </header>
          <main className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-5">{children}</main>
        </div>
      </ProviderPortalProvider>
    );
  }

  // বাড়িওয়ালার dashboard এর মতো — বাঁয়ে sidebar, উপরে header, ফোনে নিচে menu
  return (
    <ProviderPortalProvider portal={shown}>
      <SocketProvider token={token}>
        <ProviderBadges portal={shown} refetch={refetchBadges} />
        <div className="min-h-screen bg-canvas">
          <ProviderSidebar isCollapsed={isCollapsed} />
          <div className={cn("pb-22 transition-[padding] duration-200 md:pb-6", isCollapsed ? "md:pl-20" : "md:pl-68")}>
            <ProviderTopbar profile={profile} account={account.data} onLogout={handleLogout} isCollapsed={isCollapsed} onToggleSidebar={toggleSidebar} />
            <main className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-5 md:px-6">{children}</main>
          </div>
          <ProviderBottomNav />
        </div>
      </SocketProvider>
    </ProviderPortalProvider>
  );
};

export default ProviderShell;
