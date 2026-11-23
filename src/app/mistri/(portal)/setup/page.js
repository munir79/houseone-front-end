"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import MistriProfileForm from "@/components/mistri/MistriProfileForm";
import Card from "@/components/ui/Card";
import { useGetMyProfileQuery } from "@/redux/features/auth/authApi";
import { useGetMyMistriProfileQuery } from "@/redux/features/mistri/mistriApi";

// প্রথমবার — শুধু আবশ্যিক ঘর; বাকিটা পরে প্রোফাইল পাতায়
const MistriSetupPage = () => {
  const router = useRouter();
  const { data: account } = useGetMyProfileQuery();
  const { data: mine } = useGetMyMistriProfileQuery();
  const hasProfile = Boolean(mine?.data);

  // প্রোফাইল আগেই আছে — হোমে
  useEffect(() => {
    if (hasProfile) router.replace("/mistri");
  }, [hasProfile, router]);

  return (
    <>
      <div>
        <h1 className="text-xl font-bold">প্রোফাইল চালু করুন</h1>
        <p className="mt-1 text-sm text-muted">কী কাজ করেন আর কোথায় — এটুকু দিলেই কাছের মানুষ আপনাকে খুঁজে পাবেন। ছবি আর বাকি তথ্য পরে দিতে পারবেন।</p>
      </div>
      <Card>
        <MistriProfileForm profile={null} account={account?.data} isSetup />
      </Card>
    </>
  );
};

export default MistriSetupPage;
