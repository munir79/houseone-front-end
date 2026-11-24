"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthToken } from "@/hooks/useAuthToken";
import { getToken } from "@/lib/authStorage";
import { HOME_OF } from "@/lib/portals";
import { useGetMyProfileQuery } from "@/redux/features/auth/authApi";

// বুকিং করতে পারেন গ্রাহক আর বাড়িওয়ালা; মিস্ত্রি বা গাড়িওয়ালা নিজের portal এ
export const CAN_BOOK = ["customer", "owner"];

// নতুন অনুরোধ আর login — public পাতা, login ছাড়া খোলা; login করা থাকলে login পাতা থেকে "আমার বুকিং" এ
const BookingGate = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  const token = useAuthToken();
  const { data: account } = useGetMyProfileQuery(undefined, { skip: !token });
  const accountType = account?.data?.accountType ?? null;

  useEffect(() => {
    if (accountType && !CAN_BOOK.includes(accountType)) router.replace(HOME_OF[accountType] ?? "/");
  }, [accountType, router]);

  useEffect(() => {
    if (getToken() && pathname === "/booking/login") router.replace("/booking");
  }, [token, pathname, router]);

  return children;
};

export default BookingGate;
