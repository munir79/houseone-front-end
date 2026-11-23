"use client";

import { useState } from "react";
import { toast } from "sonner";
import PasswordSection from "@/components/settings/PasswordSection";
import SettingsSection from "@/components/settings/SettingsSection";
import Checkbox from "@/components/ui/Checkbox";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { useGetAccountQuery, useUpdateAccountSettingsMutation } from "@/redux/features/account/accountApi";

// চাপলেই সেভ — না হলে আগের অবস্থায় ফেরে
const EmailSection = ({ account }) => {
  const [isOn, setIsOn] = useState(account.settings.emailNotifications);
  const [updateSettings] = useUpdateAccountSettingsMutation();

  const toggle = async (next) => {
    setIsOn(next);
    try {
      await updateSettings({ emailNotifications: next }).unwrap();
      toast.success(next ? "ইমেইল চালু হয়েছে" : "ইমেইল বন্ধ হয়েছে");
    } catch (err) {
      setIsOn(!next);
      toast.error(getErrorMessage(err, "সেভ হয়নি। আবার চেষ্টা করুন।"));
    }
  };

  return (
    <SettingsSection title="নোটিশ" description="নতুন রেটিং বা গ্রাহকের খবর app-এ আসবে। চাইলে ইমেইলেও।" data-settings="notifications">
      <div className="rounded-xl bg-background px-3">
        <Checkbox id="emailNotifications" label="ইমেইলেও পাঠান" description={account.email} checked={isOn} onChange={(e) => toggle(e.target.checked)} />
      </div>
    </SettingsSection>
  );
};

// মিস্ত্রির সেটিংস — account, password, নোটিশ
const MistriSettingsPage = () => {
  const { data } = useGetAccountQuery();
  const account = data?.data;

  return (
    <>
      <PageHeader title="সেটিংস" />
      {!account ? (
        <Skeleton className="h-48 w-full" />
      ) : (
        <div className="flex flex-col gap-4">
          <SettingsSection title="Account" description="login এর ইমেইল। নাম আর মোবাইল বদলাতে আমার প্রোফাইল পাতায় যান।" data-settings="account">
            <p className="rounded-xl bg-background px-3 py-2.5 text-sm font-medium break-all">{account.email}</p>
          </SettingsSection>
          <PasswordSection />
          <EmailSection account={account} />
        </div>
      )}
    </>
  );
};

export default MistriSettingsPage;
