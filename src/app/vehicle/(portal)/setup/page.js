"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import TeamInvites from "@/components/vehicle/TeamInvites";
import VehicleProfileForm from "@/components/vehicle/VehicleProfileForm";
import { useGetMyProfileQuery } from "@/redux/features/auth/authApi";
import { useGetMyVehicleProfileQuery } from "@/redux/features/vehicle/vehicleApi";

// প্রথমবার — তিন ধাপে আবশ্যিক ঘর; বাকিটা পরে প্রোফাইল পাতায়
const VehicleSetupPage = () => {
  const router = useRouter();
  const { data: account } = useGetMyProfileQuery();
  const { data: mine } = useGetMyVehicleProfileQuery();
  const hasProfile = Boolean(mine?.data);

  // প্রোফাইল আগেই আছে — ড্যাশবোর্ডে
  useEffect(() => {
    if (hasProfile) router.replace("/vehicle");
  }, [hasProfile, router]);

  return (
    <>
      <TeamInvites />
      <div>
        <p className="text-sm font-semibold text-primary">মাত্র ৩ ধাপ · ৩ মিনিট</p>
        <h1 className="mt-1 text-2xl font-bold">প্রোফাইল চালু করুন</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted">আপনি কে, কোন গাড়ি, আর কোথা থেকে কাজ নেন — এটুকু দিলেই কাছের গ্রাহক আপনাকে খুঁজে পাবেন। ছবি আর বাকি তথ্য পরে দিতে পারবেন।</p>
      </div>
      <VehicleProfileForm profile={null} account={account?.data} isSetup />
    </>
  );
};

export default VehicleSetupPage;
