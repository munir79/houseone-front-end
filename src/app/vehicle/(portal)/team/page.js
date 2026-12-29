"use client";

import { useState } from "react";
import Link from "next/link";
import { MailPlus, Truck, UserRound, UsersRound } from "lucide-react";
import { toast } from "sonner";
import DriverLinkButton from "@/components/vehicle/DriverLinkButton";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import EmptyState from "@/components/ui/EmptyState";
import Input from "@/components/ui/Input";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { formatDate } from "@/lib/tenancyOptions";
import { typeName } from "@/lib/vehicleOptions";
import { useGetVehicleTeamQuery, useInviteVehicleManagerMutation, useRemoveVehicleManagerMutation, useRevokeDriverLinkMutation } from "@/redux/features/vehicle/vehicleApi";

const MEMBER_STATUS = { pending: { label: "দাওয়াত পাঠানো", tone: "bg-warning-soft text-warning-foreground" }, active: { label: "যোগ দিয়েছেন", tone: "bg-success-soft text-success-foreground" } };

// ম্যানেজার — ইমেইলে দাওয়াত, তালিকা, সরানো
const ManagersCard = ({ members }) => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [removing, setRemoving] = useState(null);
  const [invite, { isLoading: isInviting }] = useInviteVehicleManagerMutation();
  const [remove, { isLoading: isRemoving }] = useRemoveVehicleManagerMutation();

  const handleInvite = async (event) => {
    event.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("সঠিক ইমেইল দিন");
    setError("");
    try {
      await invite(email.trim().toLowerCase()).unwrap();
      setEmail("");
      toast.success("দাওয়াত পাঠানো হয়েছে");
    } catch (err) {
      setError(getErrorMessage(err, "দাওয়াত পাঠানো যায়নি।"));
    }
  };

  const handleRemove = async () => {
    try {
      await remove(removing._id).unwrap();
      toast.success("টিম থেকে সরানো হয়েছে");
      setRemoving(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "সরানো যায়নি।"));
    }
  };

  return (
    <Card className="flex flex-col gap-4">
      <div>
        <h2 className="flex items-center gap-2 text-base font-bold">
          <UsersRound className="h-5 w-5 text-primary" aria-hidden="true" />
          ম্যানেজার
        </h2>
        <p className="mt-1 text-sm text-muted">ম্যানেজার নিজের account এ login করে অনুরোধে দাম দেবেন, বুকিং সামলাবেন আর গাড়ি বসাবেন। প্রোফাইল, গাড়ির তালিকা আর টিম শুধু আপনি বদলাবেন।</p>
      </div>

      <form onSubmit={handleInvite} noValidate className="flex flex-col gap-2 sm:flex-row sm:items-start">
        <Input id="invite-email" type="email" inputMode="email" autoComplete="off" placeholder="manager@email.com" aria-label="ম্যানেজারের ইমেইল" value={email} onChange={(e) => setEmail(e.target.value)} error={error} className="flex-1" />
        <Button type="submit" isLoading={isInviting} className="shrink-0">
          <MailPlus className="h-4 w-4" aria-hidden="true" />
          দাওয়াত দিন
        </Button>
      </form>

      {members.length === 0 ? (
        <p className="rounded-xl bg-background px-3 py-3 text-sm text-muted">এখনো কোনো ম্যানেজার নেই। একাই সামলালে দরকার নেই।</p>
      ) : (
        <ul data-team-members className="flex flex-col divide-y divide-border">
          {members.map((member) => (
            <li key={member._id} data-member={member.email} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center">
              <span className="flex min-w-0 flex-1 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                  <UserRound className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className={cn("block text-sm font-semibold", member.name ? "wrap-break-word" : "break-all")}>{member.name || member.email}</span>
                  {member.name && <span className="block text-xs break-all text-muted">{member.email}</span>}
                  <span className="block text-xs text-muted">{member.status === "active" ? `যোগ দিয়েছেন ${formatDate(member.joinedAt)}` : `দাওয়াত ${formatDate(member.invitedAt)}`}</span>
                </span>
              </span>
              <span className="flex items-center gap-2 pl-13 sm:pl-0">
                <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", MEMBER_STATUS[member.status]?.tone)}>{MEMBER_STATUS[member.status]?.label}</span>
                <Button size="sm" variant="ghost" className="text-danger!" onClick={() => setRemoving(member)} data-member-remove={member.email}>
                  {member.status === "active" ? "সরান" : "দাওয়াত বাতিল"}
                </Button>
              </span>
            </li>
          ))}
        </ul>
      )}

      {removing && (
        <ConfirmDialog
          title={removing.status === "active" ? "টিম থেকে সরাবেন?" : "দাওয়াত বাতিল করবেন?"}
          message={`${removing.name || removing.email} আর আপনার কোম্পানির অনুরোধ, বিড বা বুকিং দেখতে পারবেন না।`}
          confirmLabel="হ্যাঁ, সরান"
          isLoading={isRemoving}
          onConfirm={handleRemove}
          onClose={() => setRemoving(null)}
        />
      )}
    </Card>
  );
};

// চালক — login নেই; প্রতিটা গাড়ির জন্য গোপন link, যেকোনো সময় বন্ধ
const DriversCard = ({ drivers }) => {
  const [revoke] = useRevokeDriverLinkMutation();

  const handleRevoke = async (vehicleId) => {
    try {
      await revoke(vehicleId).unwrap();
      toast.success("link বন্ধ হয়েছে");
    } catch (err) {
      toast.error(getErrorMessage(err, "বন্ধ করা যায়নি।"));
    }
  };

  return (
    <Card className="flex flex-col gap-4">
      <div>
        <h2 className="flex items-center gap-2 text-base font-bold">
          <Truck className="h-5 w-5 text-primary" aria-hidden="true" />
          চালক
        </h2>
        <p className="mt-1 text-sm text-muted">চালকের login লাগে না। WhatsApp এ একটা গোপন link যায় — সেখানে শুধু তাঁর গাড়িতে বসানো কাজ, ঠিকানা আর গ্রাহকের নম্বর। কাজ শেষে তিনি &quot;কাজ শেষ&quot; চাপবেন। চালক বদলালে link বন্ধ করে দিন।</p>
      </div>

      {drivers.length === 0 ? (
        <EmptyState icon={Truck} title="কোনো গাড়ি নেই" description="প্রোফাইলে গাড়ি যোগ করুন।" />
      ) : (
        <ul data-team-drivers className="flex flex-col divide-y divide-border">
          {drivers.map((driver) => (
            <li key={driver.vehicleId} data-driver-row={driver.vehicleId} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center">
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold wrap-break-word">
                  {typeName(driver.type)}
                  {driver.status === "repair" && <span className="ml-2 text-xs font-normal text-warning-foreground">এখন বন্ধ</span>}
                </span>
                <span className="block text-xs wrap-break-word text-muted">{driver.driverPhone ? `${driver.driverName || "চালক"} · ${driver.driverPhone}` : "চালকের নাম আর মোবাইল দেওয়া নেই"}</span>
                {driver.hasLink && <span className="block text-xs text-success">link চালু{driver.lastSeenAt ? ` · শেষ দেখেছেন ${formatDate(driver.lastSeenAt)}` : " · এখনো খোলেননি"}</span>}
              </span>
              {driver.driverPhone ? (
                <span className="flex flex-wrap gap-2">
                  <DriverLinkButton vehicleId={driver.vehicleId} hasLink={driver.hasLink} label="link পাঠান" />
                  {driver.hasLink && (
                    <Button size="sm" variant="ghost" className="text-danger!" onClick={() => handleRevoke(driver.vehicleId)} data-driver-revoke={driver.vehicleId}>
                      link বন্ধ
                    </Button>
                  )}
                </span>
              ) : (
                <Link href="/vehicle/profile" className="text-sm font-semibold text-primary hover:underline">
                  চালক যোগ করুন →
                </Link>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
};

// কোম্পানির টিম — ম্যানেজার আর চালক
const VehicleTeamPage = () => {
  const { data, isLoading } = useGetVehicleTeamQuery(undefined, { refetchOnMountOrArgChange: 30 });
  const team = data?.data;

  return (
    <>
      <PageHeader title="টিম ও চালক" description="কোম্পানির কাজ ভাগ করে নিন — ম্যানেজার দাম দেন ও বুকিং সামলান, চালক নিজের কাজ দেখেন।" />
      {isLoading || !team ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
          <ManagersCard members={team.members} />
          <DriversCard drivers={team.drivers} />
        </div>
      )}
    </>
  );
};

export default VehicleTeamPage;
