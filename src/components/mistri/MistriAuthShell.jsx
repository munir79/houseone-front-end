"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MistriBadge } from "@/components/mistri/MistriShell";
import Card from "@/components/ui/Card";
import Logo from "@/components/ui/Logo";
import { getToken } from "@/lib/authStorage";

// মিস্ত্রির login ও account খোলা — বাড়িওয়ালার পাতা থেকে আলাদা, ফোনে সহজ
const MistriAuthShell = ({ title, subtitle, children }) => {
  const router = useRouter();

  // আগে থেকেই login — portal এ (মালিক হলে সেখান থেকে নিজের জায়গায় যাবেন)
  useEffect(() => {
    if (getToken()) router.replace("/mistri");
  }, [router]);

  return (
    <div className="flex min-h-screen flex-col items-center bg-background px-4 py-8">
      <Link href="/" className="flex items-center gap-2" aria-label="HouseOne">
        <Logo />
        <MistriBadge />
      </Link>
      <Card className="mt-6 w-full max-w-md">
        <h1 className="text-xl font-bold">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
        <div className="mt-5">{children}</div>
      </Card>
    </div>
  );
};

export default MistriAuthShell;
