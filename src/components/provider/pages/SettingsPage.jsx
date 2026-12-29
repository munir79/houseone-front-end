"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import PasswordSection from "@/components/settings/PasswordSection";
import SettingsSection from "@/components/settings/SettingsSection";
import Checkbox from "@/components/ui/Checkbox";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import Tabs from "@/components/ui/Tabs";
import { useProviderPortal } from "@/components/provider/ProviderPortal";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { textPicker } from "@/lib/portals/portalText";
import { useGetAccountQuery, useUpdateAccountSettingsMutation } from "@/redux/features/account/accountApi";

// চাপলেই সেভ — না হলে আগের অবস্থায় ফেরে
const EmailSection = ({ account, t }) => {
  const [isOn, setIsOn] = useState(account.settings.emailNotifications);
  const [updateSettings] = useUpdateAccountSettingsMutation();

  const toggle = async (next) => {
    setIsOn(next);
    try {
      await updateSettings({ emailNotifications: next }).unwrap();
      toast.success(next ? t("ইমেইল চালু হয়েছে", "Email turned on") : t("ইমেইল বন্ধ হয়েছে", "Email turned off"));
    } catch (err) {
      setIsOn(!next);
      toast.error(getErrorMessage(err, t("সেভ হয়নি। আবার চেষ্টা করুন।", "Could not save. Please try again.")));
    }
  };

  return (
    <SettingsSection title={t("নোটিশ", "Notifications")} description={t("নতুন রেটিং বা গ্রাহকের খবর app-এ আসবে। চাইলে ইমেইলেও।", "New ratings and client updates appear in the app. You can get them by email too.")} data-settings="notifications">
      <div className="rounded-xl bg-background px-3">
        <Checkbox id="emailNotifications" label={t("ইমেইলেও পাঠান", "Also send by email")} description={account.email} checked={isOn} onChange={(e) => toggle(e.target.checked)} />
      </div>
    </SettingsSection>
  );
};

// account, password আর নোটিশ — tab ছাড়া পাতায় একসাথে
const GeneralSections = ({ account, lang, t, part = "all" }) => (
  <div className="flex flex-col gap-4">
    {part !== "notifications" && (
      <>
        <SettingsSection title={t("Account", "Account")} description={t("login এর ইমেইল। নাম আর মোবাইল বদলাতে আমার প্রোফাইল পাতায় যান।", "Your login email. To change your name or mobile, go to My profile.")} data-settings="account">
          <p className="rounded-xl bg-background px-3 py-2.5 text-sm font-medium break-all">{account.email}</p>
        </SettingsSection>
        <PasswordSection lang={lang} />
      </>
    )}
    {part !== "account" && <EmailSection account={account} t={t} />}
  </div>
);

// tab সহ (এখন শুধু ইঞ্জিনিয়ার) — কোন tab খোলা, তা link এর ?tab= এ; পাতাকে Suspense এর ভেতরে রাখতে হয়
const TabbedSettings = ({ extraTabs, account, lang, t }) => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const tabs = [{ value: "account", label: t("Account", "Account") }, { value: "notifications", label: t("নোটিশ", "Notifications") }, ...extraTabs];
  const requested = searchParams.get("tab");
  const active = tabs.some(({ value }) => value === requested) ? requested : "account";
  const extra = extraTabs.find(({ value }) => value === active);

  return (
    <>
      <Tabs tabs={tabs} active={active} label={t("সেটিংস", "Settings")} onChange={(value) => router.replace(`${pathname}?tab=${value}`, { scroll: false })} />
      {extra ? extra.content : !account ? <Skeleton className="h-48 w-full" /> : <GeneralSections account={account} lang={lang} t={t} part={active} />}
    </>
  );
};

// মিস্ত্রির সেটিংস — account, password, নোটিশ; extraTabs থাকলে উপরে tab (Account · Notifications · …)
const SettingsPage = ({ extraTabs = null }) => {
  const { lang } = useProviderPortal();
  const t = textPicker(lang);
  const { data } = useGetAccountQuery();
  const account = data?.data;

  return (
    <>
      <PageHeader title={t("সেটিংস", "Settings")} />
      {extraTabs ? <TabbedSettings extraTabs={extraTabs} account={account} lang={lang} t={t} /> : !account ? <Skeleton className="h-48 w-full" /> : <GeneralSections account={account} lang={lang} t={t} />}
    </>
  );
};

export default SettingsPage;
