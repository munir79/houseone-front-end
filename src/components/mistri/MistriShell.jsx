"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { Home, LogOut, MoreHorizontal, UserRound, WifiOff, Wrench } from "lucide-react";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import Logo from "@/components/ui/Logo";
import Skeleton from "@/components/ui/Skeleton";
import { useAuthToken } from "@/hooks/useAuthToken";
import { clearAuth, getToken } from "@/lib/authStorage";
import { cn } from "@/lib/cn";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { apiSlice } from "@/redux/api/apiSlice";
import { useGetMyProfileQuery } from "@/redux/features/auth/authApi";
import { useGetMyMistriProfileQuery } from "@/redux/features/mistri/mistriApi";

const NAV = [
  { label: "হোম", href: "/mistri", icon: Home },
  { label: "প্রোফাইল", href: "/mistri/profile", icon: UserRound },
  { label: "আরও", href: "/mistri/more", icon: MoreHorizontal },
];

export const MistriBadge = () => (
  <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary">
    <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
    মিস্ত্রি
  </span>
);

// মিস্ত্রির portal — বাড়িওয়ালার menu বা toggle নেই; ফোনে নিচে, বড় পর্দায় উপরে menu
const MistriShell = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useDispatch();
  const token = useAuthToken();
  const { data: account, error, refetch } = useGetMyProfileQuery(undefined, { skip: !token });
  const isMistri = account?.data?.accountType === "mistri";
  const { data: mine, isLoading: isProfileLoading, isFetching } = useGetMyMistriProfileQuery(undefined, { skip: !isMistri });
  const profile = mine?.data;
  const isSetup = pathname === "/mistri/setup";
  // ফর্মের পাতায় ডানে preview — তাই চওড়া
  const width = isSetup || pathname === "/mistri/profile" ? "max-w-5xl" : "max-w-3xl";
  // সেভের পরে নতুন তথ্য আসার আগে পুরনো "প্রোফাইল নেই" দেখে setup এ ফেরত পাঠায় না
  const needsSetup = isMistri && !isProfileLoading && !isFetching && mine && !profile;

  useEffect(() => {
    if (!getToken()) router.replace("/mistri/login");
  }, [router]);

  // মালিকের account এখানে নয়
  useEffect(() => {
    if (account && !isMistri) router.replace("/dashboard");
  }, [account, isMistri, router]);

  useEffect(() => {
    if (needsSetup && !isSetup) router.replace("/mistri/setup");
  }, [needsSetup, isSetup, router]);

  const handleLogout = () => {
    clearAuth();
    dispatch(apiSlice.util.resetApiState());
    router.replace("/mistri/login");
  };

  if (error && !account) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <EmptyState icon={WifiOff} title="Account আনা যায়নি" description={getErrorMessage(error)} action={<Button onClick={refetch}>আবার চেষ্টা করুন</Button>} />
      </div>
    );
  }

  if (!token || !isMistri || isProfileLoading || !mine || (needsSetup && !isSetup) || (!profile && !isSetup)) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-4">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-8">
      <header className="sticky top-0 z-30 border-b border-border bg-surface">
        <div className={cn("mx-auto flex items-center justify-between gap-3 px-4 py-3", width)}>
          <Link href="/mistri" className="flex items-center gap-2" aria-label="HouseOne মিস্ত্রি">
            <Logo />
            <MistriBadge />
          </Link>
          {!isSetup && (
            <nav className="hidden items-center gap-1 md:flex" aria-label="মিস্ত্রি menu">
              {NAV.map(({ label, href, icon: Icon }) => (
                <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className={cn("flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold", pathname === href ? "bg-primary-soft text-primary" : "text-muted hover:text-foreground")}>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {label}
                </Link>
              ))}
            </nav>
          )}
          <Button size="sm" variant="ghost" onClick={handleLogout} aria-label="Logout">
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">বের হন</span>
          </Button>
        </div>
      </header>

      <main className={cn("mx-auto flex w-full flex-col gap-4 px-4 py-5", width)}>{children}</main>

      {!isSetup && (
        <nav data-mistri-bottom-nav aria-label="মিস্ত্রি menu" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
          {NAV.map(({ label, href, icon: Icon }) => (
            <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className={cn("flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-semibold", pathname === href ? "text-primary" : "text-muted")}>
              <Icon className="h-5 w-5" aria-hidden="true" />
              {label}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
};

export default MistriShell;
