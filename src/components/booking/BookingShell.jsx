"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { ClipboardList, LogOut, Plus } from "lucide-react";
import Button from "@/components/ui/Button";
import Logo from "@/components/ui/Logo";
import Skeleton from "@/components/ui/Skeleton";
import { useAuthToken } from "@/hooks/useAuthToken";
import { clearAuth, getToken } from "@/lib/authStorage";
import { cn } from "@/lib/cn";
import { HOME_OF } from "@/lib/portals";
import { apiSlice } from "@/redux/api/apiSlice";
import { useGetMyProfileQuery } from "@/redux/features/auth/authApi";
import SocketProvider from "@/socket/SocketProvider";

// login ছাড়া খোলা যায় — নতুন অনুরোধ আর কোডে login
const OPEN_PATHS = ["/booking/new", "/booking/login"];
// বুকিং করতে পারেন গ্রাহক আর বাড়িওয়ালা; মিস্ত্রি বা গাড়িওয়ালা নিজের portal এ
const CAN_BOOK = ["customer", "owner"];

// গ্রাহকের শিফটিং বুকিং — হালকা উপরের menu, ফোনে সহজ
const BookingShell = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useDispatch();
  const token = useAuthToken();
  const { data: account } = useGetMyProfileQuery(undefined, { skip: !token });
  const accountType = account?.data?.accountType ?? null;
  const isOpenPath = OPEN_PATHS.includes(pathname);

  // redirect এর আগে সরাসরি browser এ দেখা — hook এর এক মুহূর্তের খালি মানে ভুল করে login এ না পাঠায়
  useEffect(() => {
    if (!getToken() && !isOpenPath) router.replace("/booking/login");
  }, [token, isOpenPath, router]);

  useEffect(() => {
    if (accountType && !CAN_BOOK.includes(accountType)) router.replace(HOME_OF[accountType] ?? "/");
  }, [accountType, router]);

  useEffect(() => {
    if (getToken() && pathname === "/booking/login") router.replace("/booking");
  }, [token, pathname, router]);

  const handleLogout = () => {
    clearAuth();
    dispatch(apiSlice.util.resetApiState());
    router.replace("/booking/login");
  };

  const link = (href, label, Icon) => (
    <Link href={href} aria-current={pathname === href ? "page" : undefined} className={cn("flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold", pathname === href ? "bg-primary-soft text-primary" : "text-muted hover:text-foreground")}>
      <Icon className="h-4 w-4" aria-hidden="true" />
      <span className="hidden sm:inline">{label}</span>
    </Link>
  );

  const body = !token && !isOpenPath ? <Skeleton className="h-48 w-full" /> : children;

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-surface">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-4 py-3">
          <Link href="/" aria-label="Grihox">
            <Logo />
          </Link>
          <nav data-booking-nav className="flex items-center gap-1">
            {link("/booking/new", "শিফটিং বুক করুন", Plus)}
            {token && link("/booking", "আমার বুকিং", ClipboardList)}
            {token && (
              <Button size="sm" variant="ghost" onClick={handleLogout} aria-label="Logout">
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </Button>
            )}
          </nav>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-4 px-4 py-5">{token ? <SocketProvider token={token}>{body}</SocketProvider> : body}</main>
    </div>
  );
};

export default BookingShell;
