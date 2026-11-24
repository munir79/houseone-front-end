"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import EngineerProfileForm from "@/components/engineer/EngineerProfileForm";
import { useGetMyProfileQuery } from "@/redux/features/auth/authApi";
import { useGetMyEngineerProfileQuery } from "@/redux/features/engineer/engineerApi";

// প্রথমবার — দুই ধাপে আবশ্যিক ঘর; তারপর প্রকল্প যোগ
const EngineerSetupPage = () => {
  const router = useRouter();
  const { data: account } = useGetMyProfileQuery();
  const { data: mine } = useGetMyEngineerProfileQuery();
  const hasProfile = Boolean(mine?.data);

  useEffect(() => {
    if (hasProfile) router.replace("/engineer/projects");
  }, [hasProfile, router]);

  return (
    <>
      <div>
        <p className="text-sm font-semibold text-primary">মাত্র ২ ধাপ · ২ মিনিট</p>
        <h1 className="mt-1 text-2xl font-bold">প্রোফাইল চালু করুন</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted">আপনি কে, কী কাজ করেন আর কোন জেলায় — এটুকু দিলেই প্রোফাইল চালু। তারপর শেষ করা প্রকল্প যোগ করুন, মানুষ কাজ দেখেই বাছেন।</p>
      </div>
      <EngineerProfileForm profile={null} account={account?.data} isSetup />
    </>
  );
};

export default EngineerSetupPage;
