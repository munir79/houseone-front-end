"use client";

import { useState } from "react";
import { toast } from "sonner";
import SettingsSection from "@/components/settings/SettingsSection";
import Button from "@/components/ui/Button";
import PasswordInput from "@/components/ui/PasswordInput";
import { setToken } from "@/lib/authStorage";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { useChangePasswordMutation } from "@/redux/features/account/accountApi";
import { initSocket } from "@/socket/socket";

// lang "en" — ইঞ্জিনিয়ারের portal
const PasswordSection = ({ lang }) => {
  const t = (bn, en) => (lang === "en" ? en : bn);
  const [values, setValues] = useState({ current: "", next: "", confirm: "" });
  const [error, setError] = useState("");
  const [changePassword, { isLoading }] = useChangePasswordMutation();

  const handleSave = async (event) => {
    event.preventDefault();
    if (values.next.length < 8) return setError(t("নতুন পাসওয়ার্ড অন্তত ৮ অক্ষরের দিন", "The new password must be at least 8 characters"));
    if (values.next !== values.confirm) return setError(t("দুটো নতুন পাসওয়ার্ড মেলেনি", "The two new passwords do not match"));
    setError("");
    try {
      const response = await changePassword({ currentPassword: values.current, newPassword: values.next }).unwrap();
      // এই Device চালু থাকে, বাকি সব Device থেকে Logout
      setToken(response.data.token);
      initSocket(response.data.token);
      setValues({ current: "", next: "", confirm: "" });
      toast.success(t("পাসওয়ার্ড বদলেছে, অন্য সব Device থেকে Logout হয়েছে", "Password changed — you were logged out on all other devices"));
    } catch (err) {
      setError(getErrorMessage(err, t("পাসওয়ার্ড বদলানো যায়নি", "Could not change the password")));
    }
  };

  const change = (field) => (event) => setValues((prev) => ({ ...prev, [field]: event.target.value }));

  return (
    <SettingsSection title={t("পাসওয়ার্ড বদলান", "Change password")} description={t("বদলালে অন্য সব ফোন ও কম্পিউটার থেকে নিজে থেকে Logout হবে", "Changing it logs you out on every other phone and computer")} data-settings="password">
      <form onSubmit={handleSave} noValidate className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <PasswordInput id="currentPassword" label={t("এখনকার পাসওয়ার্ড", "Current password")} autoComplete="current-password" value={values.current} onChange={change("current")} />
          <PasswordInput id="newPassword" label={t("নতুন পাসওয়ার্ড", "New password")} autoComplete="new-password" value={values.next} onChange={change("next")} />
          <PasswordInput id="confirmPassword" label={t("আবার নতুন পাসওয়ার্ড", "Confirm new password")} autoComplete="new-password" value={values.confirm} onChange={change("confirm")} />
        </div>
        {error && <p className="text-sm text-danger">{error}</p>}
        <div className="flex justify-end">
          <Button type="submit" isLoading={isLoading} disabled={!values.current || !values.next}>
            Change Password
          </Button>
        </div>
      </form>
    </SettingsSection>
  );
};

export default PasswordSection;
