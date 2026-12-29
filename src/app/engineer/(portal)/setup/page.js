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
    if (hasProfile) router.replace("/engineer/projects?add=1");
  }, [hasProfile, router]);

  return (
    <>
      <div>
        <p className="text-sm font-semibold text-primary">Just 2 steps · 2 minutes</p>
        <h1 className="mt-1 text-2xl font-bold">Create your profile</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted">Tell us who you are, what you do and where — that is enough to go live. Then add your finished projects; clients choose by the work they see.</p>
      </div>
      <EngineerProfileForm profile={null} account={account?.data} isSetup />
    </>
  );
};

export default EngineerSetupPage;
