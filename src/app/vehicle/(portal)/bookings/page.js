"use client";

import { CalendarCheck } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import DriverLinkButton from "@/components/vehicle/DriverLinkButton";
import RequestSummary from "@/components/vehicle/RequestSummary";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import Select from "@/components/ui/Select";
import Skeleton from "@/components/ui/Skeleton";
import { formatMoney } from "@/lib/formatMoney";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { typeName } from "@/lib/vehicleOptions";
import { useAssignBookingVehicleMutation, useGetMyVehicleBidsQuery, useGetMyVehicleProfileQuery } from "@/redux/features/vehicle/vehicleApi";

// পাকা কাজ — গ্রাহকের নাম, নম্বর, পুরো ঠিকানা; কোম্পানি কোন গাড়ি যাবে বসায়
const VehicleBookingsPage = () => {
  const { data, isLoading } = useGetMyVehicleBidsQuery("chosen", { refetchOnMountOrArgChange: 30 });
  const { data: mine } = useGetMyVehicleProfileQuery();
  const [assign] = useAssignBookingVehicleMutation();
  const profile = mine?.data;
  const rows = [...(data?.data ?? [])].sort((a, b) => a.request.day.localeCompare(b.request.day));

  const handleAssign = async (code, vehicleId) => {
    try {
      await assign({ code, vehicleId }).unwrap();
      toast.success("গাড়ি বসানো হয়েছে");
    } catch (err) {
      toast.error(getErrorMessage(err, "হয়নি।"));
    }
  };

  return (
    <>
      <PageHeader title="বুকিং" description="পাকা কাজ — গ্রাহককে ফোন করে সময় আর মাল নিশ্চিত করে নিন। টাকা গ্রাহক সরাসরি আপনাকে দেবেন।" />
      {isLoading ? (
        <Skeleton className="h-48 w-full" />
      ) : rows.length === 0 ? (
        <EmptyState icon={CalendarCheck} title="এখনো কোনো পাকা কাজ নেই" description="নতুন অনুরোধে ভালো দাম দিন — গ্রাহক বাছলে এখানে আসবে।" />
      ) : (
        <div data-my-bookings className="flex flex-col gap-3">
          {rows.map((bid) => (
            <Card key={bid._id} className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-success-soft px-2.5 py-0.5 text-xs font-semibold text-success-foreground">বুকিং পাকা</span>
                <span className="text-lg font-bold">{formatMoney(bid.price)}</span>
              </div>
              <RequestSummary request={bid.request} showAddress />
              {bid.request.dateChange && <p className="rounded-xl bg-warning-soft px-3 py-2 text-sm text-warning-foreground">গ্রাহক তারিখ বদলাতে চান — উত্তর দিন</p>}
              <Link href={`/vehicle/requests/${bid.request.code}`} data-booking-open={bid.request.code} className="w-fit text-sm font-semibold text-primary hover:underline">
                বিস্তারিত, বাতিল বা কাজ শেষ →
              </Link>
              {profile?.kind === "company" && (
                <Select
                  id={`assign-${bid._id}`}
                  label="কোন গাড়ি যাবে"
                  placeholder="বাছুন"
                  options={profile.vehicles.filter(({ status }) => status === "active").map((vehicle) => ({ value: vehicle._id, label: `${typeName(vehicle.type)}${vehicle.regNo ? ` · ${vehicle.regNo}` : ""}${vehicle.driverName ? ` · ${vehicle.driverName}` : ""}` }))}
                  value={bid.assignedVehicle ?? ""}
                  onChange={(e) => e.target.value && handleAssign(bid.request.code, e.target.value)}
                />
              )}
              {profile?.kind === "company" && bid.assignedVehicle && profile.vehicles.some(({ _id, driverPhone }) => _id === bid.assignedVehicle && driverPhone) && (
                <div className="flex flex-wrap items-center gap-2">
                  <DriverLinkButton vehicleId={bid.assignedVehicle} />
                  <span className="text-xs text-muted">চালক link এ এই কাজ দেখবেন</span>
                </div>
              )}
              {profile?.kind === "company" && bid.placedBy && <p className="text-xs text-muted">দাম দিয়েছেন: {bid.placedBy}</p>}
            </Card>
          ))}
        </div>
      )}
    </>
  );
};

export default VehicleBookingsPage;
