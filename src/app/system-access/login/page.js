"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, KeyRound, Lock, Mail, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Logo from "@/components/ui/Logo";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { setStaffToken } from "@/lib/staffStorage";
import { useStaffLoginMutation, useStaffVerifyMutation } from "@/redux/api/staffApi";

// Grihox এর দলের login — ধাপ ১ email আর password, ধাপ ২ email এর ৬ সংখ্যার কোড
export default function SystemAccessLoginPage() {
  const router = useRouter();
  const [step, setStep] = useState("password");
  const [values, setValues] = useState({ email: "", password: "", otp: "" });
  const [login, { isLoading: isSending }] = useStaffLoginMutation();
  const [verify, { isLoading: isVerifying }] = useStaffVerifyMutation();
  const set = (field) => (event) => setValues((prev) => ({ ...prev, [field]: field === "otp" ? event.target.value.replace(/\D/g, "").slice(0, 6) : event.target.value }));

  const sendCode = async (event) => {
    event?.preventDefault();
    try {
      await login({ email: values.email, password: values.password }).unwrap();
      setStep("code");
      toast.success("We sent a 6-digit code to your email");
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't sign in. Please try again."));
    }
  };

  const finish = async (event) => {
    event.preventDefault();
    try {
      const result = await verify({ email: values.email, otp: values.otp }).unwrap();
      setStaffToken(result.data.token);
      router.replace("/system-access");
    } catch (err) {
      toast.error(getErrorMessage(err, "Wrong code. Please try again."));
    }
  };

  return (
    <main data-staff-login className="relative isolate flex min-h-dvh items-center justify-center overflow-hidden bg-linear-to-br from-sidebar via-sidebar to-sidebar-end px-4 py-10">
      <div aria-hidden="true" className="absolute -top-32 -left-24 -z-10 h-96 w-96 rounded-full bg-sidebar-accent/15 blur-3xl" />
      <div aria-hidden="true" className="absolute -right-24 -bottom-32 -z-10 h-96 w-96 rounded-full bg-sidebar-accent/10 blur-3xl" />
      <div className="flex w-full max-w-md flex-col gap-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <Logo light />
          <p className="inline-flex items-center gap-2 rounded-full bg-sidebar-foreground/10 px-3 py-1 text-sm font-semibold text-sidebar-accent">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            System access · Grihox team only
          </p>
        </div>

        <div className="rounded-3xl bg-surface p-6 shadow-2xl sm:p-8">
          {step === "password" ? (
            <form onSubmit={sendCode} noValidate className="flex flex-col gap-4">
              <div>
                <h1 className="text-xl font-bold">Sign in</h1>
                <p className="mt-1 text-sm text-muted">Use your Grihox team account. A code will be sent to your email.</p>
              </div>
              <Input id="staffEmail" type="email" label="Email" autoComplete="username" value={values.email} onChange={set("email")} />
              <Input id="staffPassword" type="password" label="Password" autoComplete="current-password" value={values.password} onChange={set("password")} />
              <Button type="submit" size="lg" fullWidth isLoading={isSending} data-staff-next>
                {!isSending && <Lock className="h-4 w-4" aria-hidden="true" />}
                Continue
              </Button>
            </form>
          ) : (
            <form onSubmit={finish} noValidate className="flex flex-col gap-4">
              <div>
                <h1 className="text-xl font-bold">Check your email</h1>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                  <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Enter the 6-digit code sent to <span className="font-semibold text-foreground">{values.email}</span>
                </p>
              </div>
              <Input id="staffOtp" inputMode="numeric" autoComplete="one-time-code" label="Code" placeholder="••••••" value={values.otp} onChange={set("otp")} className="text-center text-2xl tracking-[0.5em]" />
              <Button type="submit" size="lg" fullWidth isLoading={isVerifying} disabled={values.otp.length !== 6} data-staff-verify>
                {!isVerifying && <KeyRound className="h-4 w-4" aria-hidden="true" />}
                Sign in
              </Button>
              <div className="flex items-center justify-between text-sm">
                <button type="button" onClick={() => setStep("password")} className="inline-flex min-h-10 items-center gap-1 font-semibold text-muted hover:text-foreground">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back
                </button>
                <button type="button" onClick={sendCode} disabled={isSending} className="min-h-10 font-semibold text-primary hover:underline disabled:opacity-60">
                  Send a new code
                </button>
              </div>
            </form>
          )}
        </div>
        <p className="text-center text-xs text-sidebar-foreground/60">Every sign-in and action here is recorded.</p>
      </div>
    </main>
  );
}
