"use client";

import VehicleProfileForm from "@/components/vehicle/VehicleProfileForm";
import { useGetMyProfileQuery } from "@/redux/features/auth/authApi";
import { useGetMyVehicleProfileQuery } from "@/redux/features/vehicle/vehicleApi";

// পুরো প্রোফাইল — গাড়ি, গ্যারেজ, ছবি, কাজের সময়, দাম
const VehicleProfilePage = () => {
  const { data: account } = useGetMyProfileQuery();
  const { data: mine } = useGetMyVehicleProfileQuery();
  const profile = mine?.data;

  return (
    <>
      <div>
        <h1 className="text-2xl font-bold">প্রোফাইল ও গাড়ি</h1>
        <p className="mt-1 text-sm text-muted">গাড়ি মেরামতে গেলে চিহ্ন দিন — খোঁজায় শুধু চালু গাড়ি দেখায়।</p>
      </div>
      {profile && <VehicleProfileForm key={profile.updatedAt} profile={profile} account={account?.data} />}
    </>
  );
};

export default VehicleProfilePage;
