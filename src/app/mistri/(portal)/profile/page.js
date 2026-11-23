"use client";

import MistriProfileForm from "@/components/mistri/MistriProfileForm";
import Card from "@/components/ui/Card";
import { useGetMyProfileQuery } from "@/redux/features/auth/authApi";
import { useGetMyMistriProfileQuery } from "@/redux/features/mistri/mistriApi";

// পুরো প্রোফাইল — ছবি, কাজের সময়, অভিজ্ঞতা, দাম
const MistriProfilePage = () => {
  const { data: account } = useGetMyProfileQuery();
  const { data: mine } = useGetMyMistriProfileQuery();
  const profile = mine?.data;

  return (
    <>
      <div>
        <h1 className="text-xl font-bold">আমার প্রোফাইল</h1>
        <p className="mt-1 text-sm text-muted">যত বেশি তথ্য আর কাজের ছবি, তত বেশি মানুষ ফোন করেন।</p>
      </div>
      <Card>{profile && <MistriProfileForm key={profile.updatedAt} profile={profile} account={account?.data} />}</Card>
    </>
  );
};

export default MistriProfilePage;
