"use client";

import { Building2 } from "lucide-react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { useAnswerVehicleInviteMutation, useGetVehicleInvitesQuery } from "@/redux/features/vehicle/vehicleApi";

// কোনো কোম্পানি ম্যানেজার হতে দাওয়াত দিলে — setup এর উপরে; নিলে নিজের প্রোফাইল লাগে না
const TeamInvites = () => {
  const { data } = useGetVehicleInvitesQuery(undefined, { refetchOnMountOrArgChange: true });
  const [answer, { isLoading }] = useAnswerVehicleInviteMutation();
  const invites = data?.data ?? [];
  if (invites.length === 0) return null;

  const handleAnswer = async (id, accept) => {
    try {
      await answer({ id, accept }).unwrap();
      toast.success(accept ? "আপনি এখন কোম্পানির ম্যানেজার" : "দাওয়াত ফেরানো হয়েছে");
    } catch (err) {
      toast.error(getErrorMessage(err, "হয়নি।"));
    }
  };

  return (
    <section data-team-invites aria-label="কোম্পানির দাওয়াত" className="flex flex-col gap-3">
      {invites.map((invite) => (
        <div key={invite._id} data-invite={invite.companyName} className="flex flex-col gap-3 rounded-2xl border border-primary bg-primary-soft p-4 sm:flex-row sm:items-center">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface text-primary">
            <Building2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-bold wrap-break-word">{invite.companyName} আপনাকে ম্যানেজার হতে দাওয়াত দিয়েছে</p>
            <p className="text-sm text-muted">নিলে কোম্পানির হয়ে অনুরোধে দাম দেবেন আর বুকিং সামলাবেন — নিজের আলাদা প্রোফাইল লাগবে না।</p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button size="sm" isLoading={isLoading} onClick={() => handleAnswer(invite._id, true)} data-invite-accept>
              দাওয়াত নিন
            </Button>
            <Button size="sm" variant="outline" disabled={isLoading} onClick={() => handleAnswer(invite._id, false)} data-invite-decline>
              না
            </Button>
          </div>
        </div>
      ))}
      <p className="text-center text-sm text-muted">অথবা নিচে নিজের প্রোফাইল চালু করুন</p>
    </section>
  );
};

export default TeamInvites;
