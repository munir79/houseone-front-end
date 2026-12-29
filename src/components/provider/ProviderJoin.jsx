"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import ProviderAuthShell from "@/components/provider/ProviderAuthShell";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import PasswordInput from "@/components/ui/PasswordInput";
import { setToken } from "@/lib/authStorage";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { portalNumber, textPicker } from "@/lib/portals/portalText";
import { useResendOtpMutation, useSignUpMutation, useVerifyEmailMutation } from "@/redux/features/auth/authApi";

const RESEND_SECONDS = 60;

// ইমেইলে আসা কোড — একই পাতায়, যাতে অন্য পাতায় হারিয়ে না যান
const VerifyStep = ({ portal, email }) => {
  const router = useRouter();
  const [otp, setOtp] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const [verifyEmail, { isLoading }] = useVerifyEmailMutation();
  const [resendOtp, { isLoading: isResending }] = useResendOtpMutation();
  const t = textPicker(portal.lang);

  useEffect(() => {
    if (secondsLeft <= 0) return undefined;
    const timer = setTimeout(() => setSecondsLeft((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (otp.trim().length !== 6) return toast.error(t("৬ সংখ্যার কোড দিন", "Enter the 6-digit code"));
    try {
      const response = await verifyEmail({ email, otp: otp.trim() }).unwrap();
      setToken(response.data.token);
      toast.success(t("ইমেইল যাচাই হয়েছে", "Email verified"));
      router.replace(`${portal.base}/setup`);
    } catch (err) {
      toast.error(getErrorMessage(err, t("কোড মেলেনি।", "That code didn't match.")));
    }
  };

  const handleResend = async () => {
    try {
      await resendOtp({ email }).unwrap();
      setSecondsLeft(RESEND_SECONDS);
      toast.success(t("নতুন কোড পাঠানো হয়েছে", "New code sent"));
    } catch (err) {
      toast.error(getErrorMessage(err, t("পাঠানো যায়নি।", "Could not send.")));
    }
  };

  return (
    <form data-portal-verify onSubmit={handleVerify} noValidate className="flex flex-col gap-4">
      <p className="text-sm">
        {t(
          <>
            <span className="font-semibold break-all">{email}</span> এ একটা ৬ সংখ্যার কোড পাঠানো হয়েছে।
          </>,
          <>
            We sent a 6-digit code to <span className="font-semibold break-all">{email}</span>.
          </>
        )}
      </p>
      <Input id="otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} label={t("কোড", "Code")} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} />
      <Button type="submit" size="lg" fullWidth isLoading={isLoading}>
        {t("যাচাই করুন", "Verify")}
      </Button>
      <Button variant="ghost" disabled={secondsLeft > 0 || isResending} isLoading={isResending} onClick={handleResend}>
        {secondsLeft > 0 ? `${t("আবার পাঠান", "Resend")} (${portalNumber(portal.lang, secondsLeft)})` : t("আবার পাঠান", "Resend code")}
      </Button>
    </form>
  );
};

// account খোলা — নাম, মোবাইল, ইমেইল, পাসওয়ার্ড; তারপর ইমেইলের কোড
const JoinForm = ({ portal, title, subtitle, perks }) => {
  const searchParams = useSearchParams();
  const [verifyEmailOf, setVerifyEmailOf] = useState(searchParams.get("verify") ?? "");
  const [values, setValues] = useState({ name: "", phone: "", email: "", password: "" });
  const [signUp, { isLoading }] = useSignUpMutation();
  const change = (field) => (e) => setValues((prev) => ({ ...prev, [field]: e.target.value }));
  const t = textPicker(portal.lang);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!values.name.trim()) return toast.error(t("নাম লিখুন", "Enter your name"));
    if (!/^01[3-9]\d{8}$/.test(values.phone.replace(/[\s-]/g, ""))) return toast.error(t("সঠিক মোবাইল নম্বর লিখুন", "Enter a valid mobile number"));
    if (!values.email.trim()) return toast.error(t("ইমেইল লিখুন", "Enter your email"));
    if (values.password.length < 8) return toast.error(t("পাসওয়ার্ড অন্তত ৮ অক্ষর", "Password needs at least 8 characters"));
    try {
      await signUp({ ...values, accountType: portal.accountType }).unwrap();
      setVerifyEmailOf(values.email.trim().toLowerCase());
    } catch (err) {
      toast.error(getErrorMessage(err, t("account খোলা যায়নি।", "Could not create the account.")));
    }
  };

  if (verifyEmailOf) {
    return (
      <ProviderAuthShell portal={portal} title={t("ইমেইল যাচাই", "Verify your email")}>
        <VerifyStep portal={portal} email={verifyEmailOf} />
      </ProviderAuthShell>
    );
  }

  return (
    <ProviderAuthShell portal={portal} title={title} subtitle={subtitle} perks={perks}>
      <form data-mistri-join onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Input id="joinName" label={t("নাম", "Name")} autoComplete="name" value={values.name} onChange={change("name")} />
        <Input id="joinPhone" type="tel" inputMode="tel" label={t("মোবাইল", "Mobile")} placeholder="01XXXXXXXXX" autoComplete="tel" value={values.phone} onChange={change("phone")} />
        <Input id="joinEmail" type="email" label={t("ইমেইল", "Email")} autoComplete="email" value={values.email} onChange={change("email")} />
        <PasswordInput id="joinPassword" label={t("পাসওয়ার্ড (অন্তত ৮ অক্ষর)", "Password (at least 8 characters)")} autoComplete="new-password" value={values.password} onChange={change("password")} />
        <Button type="submit" size="lg" fullWidth isLoading={isLoading}>
          {t("account খুলুন", "Create account")}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        {t("আগে account খুলেছেন?", "Already have an account?")}{" "}
        <Link href={`${portal.base}/login`} className="font-semibold text-primary hover:underline">
          {t("Login", "Log in")}
        </Link>
      </p>
    </ProviderAuthShell>
  );
};

// সেবাদাতার account খোলা — portal এর config আর লেখা দিয়ে
const ProviderJoin = (props) => (
  <Suspense>
    <JoinForm {...props} />
  </Suspense>
);

export default ProviderJoin;
