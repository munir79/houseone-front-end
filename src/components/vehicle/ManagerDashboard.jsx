"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarCheck, ChevronRight, Gavel, Inbox, LogOut } from "lucide-react";
import { toast } from "sonner";
import BusyToggle from "@/components/provider/BusyToggle";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { vehicleTypesText } from "@/lib/vehicleOptions";
import { useGetMyProfileQuery } from "@/redux/features/auth/authApi";
import { useGetMyVehicleBidsQuery, useGetVehicleRequestsQuery, useLeaveVehicleTeamMutation } from "@/redux/features/vehicle/vehicleApi";

const Shortcut = ({ href, icon: Icon, label, count, hint }) => (
  <Link href={href} className="flex items-center gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card hover:border-primary">
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
      <Icon className="h-5 w-5" aria-hidden="true" />
    </span>
    <span className="min-w-0 flex-1">
      <span className="block text-sm font-bold">{label}</span>
      <span className="block text-xs text-muted">{hint}</span>
    </span>
    <span className="text-xl font-bold">{count === undefined ? "—" : toBanglaNumber(count)}</span>
    <ChevronRight className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
  </Link>
);

// কোম্পানির ম্যানেজারের ড্যাশবোর্ড — প্রোফাইল পূরণ বা হিসাব নয়, শুধু আজকের কাজ
const ManagerDashboard = ({ profile }) => {
  const router = useRouter();
  const { data: account } = useGetMyProfileQuery();
  const { data: feed } = useGetVehicleRequestsQuery(undefined, { refetchOnMountOrArgChange: 60 });
  const { data: bids } = useGetMyVehicleBidsQuery(undefined, { refetchOnMountOrArgChange: 60 });
  const { data: bookings } = useGetMyVehicleBidsQuery("chosen", { refetchOnMountOrArgChange: 60 });
  const [leave, { isLoading: isLeaving }] = useLeaveVehicleTeamMutation();
  const [isConfirming, setIsConfirming] = useState(false);

  const handleLeave = async () => {
    try {
      await leave().unwrap();
      toast.success("টিম ছেড়েছেন");
      router.replace("/vehicle/setup");
    } catch (err) {
      toast.error(getErrorMessage(err, "হয়নি।"));
    }
  };

  return (
    <>
      <div className="min-w-0">
        <h1 className="text-2xl font-bold wrap-break-word">আসসালামু আলাইকুম, {account?.data?.name}</h1>
        <p data-manager-of className="mt-1 text-sm text-muted wrap-break-word">
          আপনি <span className="font-semibold text-foreground">{profile.name}</span> এর ম্যানেজার · {vehicleTypesText(profile.vehicles)}
        </p>
      </div>

      <BusyToggle isBusy={profile.isBusy} />

      <div className="grid gap-3 sm:grid-cols-3">
        <Shortcut href="/vehicle/requests" icon={Inbox} label="নতুন অনুরোধ" hint="দাম দিন" count={feed?.data?.length} />
        <Shortcut href="/vehicle/bids" icon={Gavel} label="অপেক্ষায় থাকা বিড" hint="গ্রাহক এখনো বাছেননি" count={bids?.data?.filter(({ status }) => status === "active").length} />
        <Shortcut href="/vehicle/bookings" icon={CalendarCheck} label="পাকা বুকিং" hint="গাড়ি বসান, চালককে link দিন" count={bookings?.data?.filter(({ request }) => request.status === "booked").length} />
      </div>

      <Card className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <p className="min-w-0 flex-1 text-sm text-muted">প্রোফাইল, গাড়ির তালিকা আর টিম কোম্পানির মালিক বদলান। কিছু ভুল দেখলে তাঁকে জানান।</p>
        <Button size="sm" variant="ghost" className="text-danger!" onClick={() => setIsConfirming(true)} data-team-leave>
          <LogOut className="h-4 w-4" aria-hidden="true" />
          টিম ছাড়ুন
        </Button>
      </Card>

      {isConfirming && (
        <ConfirmDialog
          title="টিম ছাড়বেন?"
          message={`${profile.name} এর অনুরোধ, বিড আর বুকিং আর দেখতে পারবেন না। আবার যোগ দিতে মালিকের নতুন দাওয়াত লাগবে।`}
          confirmLabel="হ্যাঁ, ছাড়ি"
          isLoading={isLeaving}
          onConfirm={handleLeave}
          onClose={() => setIsConfirming(false)}
        />
      )}
    </>
  );
};

export default ManagerDashboard;
