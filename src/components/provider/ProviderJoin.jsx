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
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useResendOtpMutation, useSignUpMutation, useVerifyEmailMutation } from "@/redux/features/auth/authApi";

const RESEND_SECONDS = 60;

// ইমেইলে আসা কোড — একই পাতায়, যাতে অন্য পাতায় হারিয়ে না যান
const VerifyStep = ({ portal, email }) => {
  const router = useRouter();
  const [otp, setOtp] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const [verifyEmail, { isLoading }] = useVerifyEmailMutation();
  const [resendOtp, { isLoading: isResending }] = useResendOtpMutation();

  useEffect(() => {
    if (secondsLeft <= 0) return undefined;
    const timer = setTimeout(() => setSecondsLeft((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (otp.trim().length !== 6) return toast.error("৬ সংখ্যার কোড দিন");
    try {
      const response = await verifyEmail({ email, otp: otp.trim() }).unwrap();
      setToken(response.data.token);
      toast.success("ইমেইল যাচাই হয়েছে");
      router.replace(`${portal.base}/setup`);
    } catch (err) {
      toast.error(getErrorMessage(err, "কোড মেলেনি।"));
    }
  };

  const handleResend = async () => {
    try {
      await resendOtp({ email }).unwrap();
      setSecondsLeft(RESEND_SECONDS);
      toast.success("নতুন কোড পাঠানো হয়েছে");
    } catch (err) {
      toast.error(getErrorMessage(err, "পাঠানো যায়নি।"));
    }
  };

  return (
    <form data-portal-verify onSubmit={handleVerify} noValidate className="flex flex-col gap-4">
      <p className="text-sm">
        <span className="font-semibold break-all">{email}</span> এ একটা ৬ সংখ্যার কোড পাঠানো হয়েছে।
      </p>
      <Input id="otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} label="কোড" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} />
      <Button type="submit" size="lg" fullWidth isLoading={isLoading}>
        যাচাই করুন
      </Button>
      <Button variant="ghost" disabled={secondsLeft > 0 || isResending} isLoading={isResending} onClick={handleResend}>
        {secondsLeft > 0 ? `আবার পাঠান (${toBanglaNumber(secondsLeft)})` : "আবার পাঠান"}
      </Button>
    </form>
  );
};

// account খোলা — নাম, মোবাইল, ইমেইল, পাসওয়ার্ড; তারপর ইমেইলের কোড
const JoinForm = ({ portal, title, subtitle }) => {
  const searchParams = useSearchParams();
  const [verifyEmailOf, setVerifyEmailOf] = useState(searchParams.get("verify") ?? "");
  const [values, setValues] = useState({ name: "", phone: "", email: "", password: "" });
  const [signUp, { isLoading }] = useSignUpMutation();
  const change = (field) => (e) => setValues((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!values.name.trim()) return toast.error("নাম লিখুন");
    if (!/^01[3-9]\d{8}$/.test(values.phone.replace(/[\s-]/g, ""))) return toast.error("সঠিক মোবাইল নম্বর লিখুন");
    if (!values.email.trim()) return toast.error("ইমেইল লিখুন");
    if (values.password.length < 8) return toast.error("পাসওয়ার্ড অন্তত ৮ অক্ষর");
    try {
      await signUp({ ...values, accountType: portal.accountType }).unwrap();
      setVerifyEmailOf(values.email.trim().toLowerCase());
    } catch (err) {
      toast.error(getErrorMessage(err, "account খোলা যায়নি।"));
    }
  };

  if (verifyEmailOf) {
    return (
      <ProviderAuthShell portal={portal} title="ইমেইল যাচাই">
        <VerifyStep portal={portal} email={verifyEmailOf} />
      </ProviderAuthShell>
    );
  }

  return (
    <ProviderAuthShell portal={portal} title={title} subtitle={subtitle}>
      <form data-mistri-join onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Input id="joinName" label="নাম" autoComplete="name" value={values.name} onChange={change("name")} />
        <Input id="joinPhone" type="tel" inputMode="tel" label="মোবাইল" placeholder="01XXXXXXXXX" autoComplete="tel" value={values.phone} onChange={change("phone")} />
        <Input id="joinEmail" type="email" label="ইমেইল" autoComplete="email" value={values.email} onChange={change("email")} />
        <PasswordInput id="joinPassword" label="পাসওয়ার্ড (অন্তত ৮ অক্ষর)" autoComplete="new-password" value={values.password} onChange={change("password")} />
        <Button type="submit" size="lg" fullWidth isLoading={isLoading}>
          account খুলুন
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        আগে account খুলেছেন?{" "}
        <Link href={`${portal.base}/login`} className="font-semibold text-primary hover:underline">
          Login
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
