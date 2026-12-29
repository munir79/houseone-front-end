"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { useLeaveVehicleTeamMutation } from "@/redux/features/vehicle/vehicleApi";

// কোম্পানির ম্যানেজারের ড্যাশবোর্ডের নিচে — কী বদলাতে পারেন না, আর টিম ছাড়া
const ManagerLeaveCard = ({ profile }) => {
  const router = useRouter();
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

export default ManagerLeaveCard;
