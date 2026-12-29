"use client";

import { useState } from "react";
import { Check, KeyRound, Mail, ShieldCheck, X } from "lucide-react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { cn } from "@/lib/cn";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { clearStaffToken } from "@/lib/staffStorage";
import { useFinishStaffPasswordMutation, useGetStaffMeQuery, useStartStaffPasswordMutation } from "@/redux/api/staffApi";

// নিয়ম — backend এর সাথে একই (৬+ অক্ষর, অক্ষর আর সংখ্যা)
const RULES = [
  { label: "At least 6 characters", test: (value) => value.length >= 6 },
  { label: "Letters and numbers", test: (value) => /[A-Za-z]/.test(value) && /\d/.test(value) },
  { label: "Different from the current one", test: (value, current) => value.length > 0 && value !== current },
];

// দলের নিজের account — নাম, পদ; password বদল দুই ধাপে (এখনকার password, তারপর email কোড)
export default function StaffAccountPage() {
  const { data } = useGetStaffMeQuery();
  const staff = data?.data;
  const [step, setStep] = useState("form");
  const [values, setValues] = useState({ currentPassword: "", newPassword: "", confirm: "", otp: "" });
  const [start, { isLoading: isSending }] = useStartStaffPasswordMutation();
  const [finish, { isLoading: isSaving }] = useFinishStaffPasswordMutation();
  const set = (field) => (event) => setValues((prev) => ({ ...prev, [field]: field === "otp" ? event.target.value.replace(/\D/g, "").slice(0, 6) : event.target.value }));
  const rulesOk = RULES.every(({ test }) => test(values.newPassword, values.currentPassword));
  const matches = values.newPassword.length > 0 && values.newPassword === values.confirm;

  const sendCode = async (event) => {
    event?.preventDefault();
    if (!rulesOk) return toast.error("The new password doesn't follow the rules yet");
    if (!matches) return toast.error("The two new passwords don't match");
    try {
      await start({ currentPassword: values.currentPassword, newPassword: values.newPassword }).unwrap();
      setStep("code");
      toast.success("We sent a 6-digit code to your email");
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't start. Please try again."));
    }
  };

  const confirmChange = async (event) => {
    event.preventDefault();
    try {
      await finish({ currentPassword: values.currentPassword, newPassword: values.newPassword, otp: values.otp }).unwrap();
      toast.success("Password changed. Please sign in again.");
      clearStaffToken();
      setTimeout(() => window.location.replace("/system-access/login"), 900);
    } catch (err) {
      toast.error(getErrorMessage(err, "Wrong code. Please try again."));
    }
  };

  return (
    <div data-staff-account className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My account</h1>
        <p className="text-sm text-muted">Your team account and password.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <section className="flex min-w-0 flex-col gap-4 self-start rounded-2xl bg-linear-to-br from-sidebar to-sidebar-end p-5 text-sidebar-foreground shadow-card">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sidebar-accent/15 text-sidebar-accent">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-lg font-bold">{staff?.name}</p>
            <p className="truncate text-sm text-sidebar-foreground/75">{staff?.email}</p>
            <p className="mt-2 w-fit rounded-full bg-sidebar-foreground/10 px-2.5 py-1 text-xs font-semibold text-sidebar-accent">{staff?.staffRole === "super" ? "Super admin" : "Support"}</p>
          </div>
          <p className="text-xs text-sidebar-foreground/70">Changing your password signs you out everywhere, including this tab.</p>
        </section>

        <section className="flex min-w-0 flex-col gap-4 rounded-2xl bg-surface p-5 shadow-card ring-1 ring-border">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <KeyRound className="h-5 w-5 text-primary" aria-hidden="true" />
            Change password
          </h2>

          {step === "form" ? (
            <form onSubmit={sendCode} noValidate className="flex flex-col gap-4">
              <Input id="currentPassword" type="password" label="Current password" autoComplete="current-password" value={values.currentPassword} onChange={set("currentPassword")} />
              <Input id="newPassword" type="password" label="New password" autoComplete="new-password" value={values.newPassword} onChange={set("newPassword")} />
              <ul data-password-rules className="flex flex-col gap-1.5 rounded-xl bg-canvas px-4 py-3">
                {RULES.map(({ label, test }) => {
                  const ok = test(values.newPassword, values.currentPassword);
                  return (
                    <li key={label} className={cn("flex items-center gap-2 text-sm", ok ? "text-success-foreground" : "text-muted")}>
                      {ok ? <Check className="h-4 w-4" aria-hidden="true" /> : <X className="h-4 w-4" aria-hidden="true" />}
                      {label}
                    </li>
                  );
                })}
              </ul>
              <Input id="confirmPassword" type="password" label="New password again" autoComplete="new-password" value={values.confirm} onChange={set("confirm")} error={values.confirm && !matches ? "The two passwords don't match" : undefined} />
              <Button type="submit" size="lg" isLoading={isSending} disabled={!values.currentPassword || !rulesOk || !matches} data-password-next className="sm:w-fit">
                {!isSending && <Mail className="h-4 w-4" aria-hidden="true" />}
                Send code to my email
              </Button>
            </form>
          ) : (
            <form onSubmit={confirmChange} noValidate className="flex flex-col gap-4">
              <p className="text-sm text-muted">
                Enter the 6-digit code we sent to <span className="font-semibold text-foreground">{staff?.email}</span> to confirm.
              </p>
              <Input id="passwordOtp" inputMode="numeric" autoComplete="one-time-code" label="Code" placeholder="••••••" value={values.otp} onChange={set("otp")} />
              <div className="flex flex-wrap items-center gap-3">
                <Button type="submit" size="lg" isLoading={isSaving} disabled={values.otp.length !== 6} data-password-confirm>
                  {!isSaving && <KeyRound className="h-4 w-4" aria-hidden="true" />}
                  Change password
                </Button>
                <button type="button" onClick={sendCode} disabled={isSending} className="min-h-10 text-sm font-semibold text-primary hover:underline disabled:opacity-60">
                  Send a new code
                </button>
                <button type="button" onClick={() => setStep("form")} className="min-h-10 text-sm font-semibold text-muted hover:text-foreground">
                  Back
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
