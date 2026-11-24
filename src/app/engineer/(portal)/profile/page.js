"use client";

import EngineerProfileForm from "@/components/engineer/EngineerProfileForm";
import { useGetMyProfileQuery } from "@/redux/features/auth/authApi";
import { useGetMyEngineerProfileQuery } from "@/redux/features/engineer/engineerApi";

// পুরো প্রোফাইল — কাজের ধরন, জেলা, ছবি, পরিচয়, যাচাইয়ের কাগজ
const EngineerProfilePage = () => {
  const { data: account } = useGetMyProfileQuery();
  const { data: mine } = useGetMyEngineerProfileQuery();
  const profile = mine?.data;

  return (
    <>
      <div>
        <h1 className="text-2xl font-bold">প্রোফাইল</h1>
        <p className="mt-1 text-sm text-muted">যত পূর্ণ, খোঁজায় তত উপরে। যাচাইয়ের কাগজ কেউ দেখবে না।</p>
      </div>
      {profile && <EngineerProfileForm key={profile.updatedAt} profile={profile} account={account?.data} />}
    </>
  );
};

export default EngineerProfilePage;
