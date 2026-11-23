"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { LogOut, WifiOff, Wrench } from "lucide-react";
import MistriBottomNav from "@/components/mistri/MistriBottomNav";
import MistriSidebar from "@/components/mistri/MistriSidebar";
import MistriTopbar from "@/components/mistri/MistriTopbar";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import Logo from "@/components/ui/Logo";
import Skeleton from "@/components/ui/Skeleton";
import { useAuthToken } from "@/hooks/useAuthToken";
import { useSidebarCollapsed } from "@/hooks/useSidebarCollapsed";
import { clearAuth, getToken } from "@/lib/authStorage";
import { cn } from "@/lib/cn";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { apiSlice } from "@/redux/api/apiSlice";
import { useGetMyProfileQuery } from "@/redux/features/auth/authApi";
import { useGetMyMistriProfileQuery } from "@/redux/features/mistri/mistriApi";
import SocketProvider from "@/socket/SocketProvider";

export const MistriBadge = () => (
  <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary">
    <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
    মিস্ত্রি
  </span>
);

// মিস্ত্রির portal — বাড়িওয়ালার menu বা toggle নেই; চেহারা বাড়িওয়ালার dashboard এর মতো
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
  const { isCollapsed, toggleSidebar } = useSidebarCollapsed();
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

  // প্রথমবার প্রোফাইল চালু — sidebar ছাড়া, মনোযোগ শুধু ফর্মে
  if (isSetup) {
    return (
      <div className="min-h-screen bg-background">
        <header className="sticky top-0 z-30 border-b border-border bg-surface">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
            <Link href="/mistri" className="flex items-center gap-2" aria-label="HouseOne মিস্ত্রি">
              <Logo />
              <MistriBadge />
            </Link>
            <Button size="sm" variant="ghost" onClick={handleLogout} aria-label="Logout">
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">বের হন</span>
            </Button>
          </div>
        </header>
        <main className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-5">{children}</main>
      </div>
    );
  }

  // বাড়িওয়ালার dashboard এর মতো — বাঁয়ে sidebar, উপরে header, ফোনে নিচে menu
  return (
    <SocketProvider token={token}>
      <div className="min-h-screen bg-background">
        <MistriSidebar isCollapsed={isCollapsed} />
        <div className={cn("pb-22 transition-[padding] duration-200 md:pb-6", isCollapsed ? "md:pl-20" : "md:pl-68")}>
          <MistriTopbar profile={profile} account={account.data} onLogout={handleLogout} isCollapsed={isCollapsed} onToggleSidebar={toggleSidebar} />
          <main className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-5 md:px-6">{children}</main>
        </div>
        <MistriBottomNav />
      </div>
    </SocketProvider>
  );
};

export default MistriShell;
