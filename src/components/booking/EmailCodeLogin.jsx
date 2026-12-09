"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LogIn, Mail } from "lucide-react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import PasswordInput from "@/components/ui/PasswordInput";
import { setToken } from "@/lib/authStorage";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useSignInMutation } from "@/redux/features/auth/authApi";
import { useRequestEmailCodeMutation, useVerifyEmailCodeMutation } from "@/redux/features/booking/bookingApi";
import { initSocket } from "@/socket/socket";

const RESEND_SECONDS = 60;
const EMAIL = /^\S+@\S+\.\S+$/;

// Enter চাপলে — বাইরের form জমা না দিয়ে এই কাজটা
const enterDoes = (action) => (event) => {
  if (event.key !== "Enter") return;
  event.preventDefault();
  action();
};

// গ্রাহকের login — password নেই; ইমেইলে ৬ সংখ্যার কোড, প্রথমবার হলে account নিজে তৈরি
// name, phone — বুকিং ফর্ম থেকে (নতুন account এর জন্য লাগে); onDone(token) — login হলে
// checkFirst — কোড পাঠানোর আগে ফর্মের ভুল (থাকলে বার্তা); form নয় — বুকিং ফর্মের ভেতরেও বসে
const EmailCodeLogin = ({ name = "", phone = "", onDone, checkFirst, submitLabel = "কোড যাচাই করুন" }) => {
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [otp, setOtp] = useState("");
  // বাড়িওয়ালার account — একই জায়গায় password; সেবাদাতার account — অন্য ইমেইল চাওয়া
  const [usePassword, setUsePassword] = useState(false);
  const [password, setPassword] = useState("");
  const [providerNote, setProviderNote] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [requestCode, { isLoading: isSending }] = useRequestEmailCodeMutation();
  const [verifyCode, { isLoading: isVerifying }] = useVerifyEmailCodeMutation();
  const [signIn, { isLoading: isSigningIn }] = useSignInMutation();

  useEffect(() => {
    if (secondsLeft <= 0) return undefined;
    const timer = setTimeout(() => setSecondsLeft((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const send = async () => {
    const problem = checkFirst?.();
    if (problem) return toast.error(problem);
    const address = (sentTo || email).trim();
    if (!EMAIL.test(address)) return toast.error("সঠিক ইমেইল লিখুন");
    setUsePassword(false);
    setProviderNote("");
    try {
      await requestCode({ email: address, name, phone }).unwrap();
      setSentTo(address.toLowerCase());
      setSecondsLeft(RESEND_SECONDS);
      toast.success("ইমেইলে কোড পাঠানো হয়েছে");
    } catch (err) {
      if (err?.data?.code === "USE_PASSWORD") return setUsePassword(true);
      if (err?.data?.code === "PROVIDER_ACCOUNT") return setProviderNote(getErrorMessage(err));
      toast.error(getErrorMessage(err, "কোড পাঠানো যায়নি।"));
    }
  };

  const finish = (token) => {
    setToken(token);
    initSocket(token);
    onDone?.(token);
  };

  // বাড়িওয়ালা — password দিয়ে এখানেই login, তারপর ফর্ম নিজে থেকে জমা
  const loginWithPassword = async () => {
    if (!password) return toast.error("password লিখুন");
    try {
      const response = await signIn({ email: email.trim(), password, portal: "owner" }).unwrap();
      finish(response.data.token);
    } catch (err) {
      toast.error(getErrorMessage(err, "login হয়নি।"));
    }
  };

  const verify = async () => {
    if (otp.trim().length !== 6) return toast.error("৬ সংখ্যার কোড দিন");
    try {
      const response = await verifyCode({ email: sentTo, otp: otp.trim() }).unwrap();
      finish(response.data.token);
    } catch (err) {
      toast.error(getErrorMessage(err, "কোড মেলেনি।"));
    }
  };

  if (!sentTo) {
    return (
      <div data-email-code className="flex flex-col gap-3">
        <Input
          id="codeEmail"
          type="email"
          autoComplete="email"
          label="আপনার ইমেইল"
          placeholder="name@gmail.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setUsePassword(false);
            setProviderNote("");
          }}
          onKeyDown={enterDoes(usePassword ? loginWithPassword : send)}
        />
        {providerNote && (
          <p data-provider-account className="rounded-xl border border-warning/40 bg-warning-soft px-3 py-2.5 text-sm text-warning-foreground">
            {providerNote}
          </p>
        )}
        {usePassword ? (
          <div data-use-password className="flex flex-col gap-3 rounded-xl border border-primary/30 bg-primary-soft p-3">
            <p className="text-sm">এই ইমেইলে আপনার বাড়িওয়ালার account আছে — password দিয়ে এখানেই login করুন, লেখা থেকে যাবে।</p>
            <PasswordInput id="codePassword" label="Password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={enterDoes(loginWithPassword)} />
            <Button type="button" size="lg" fullWidth isLoading={isSigningIn} onClick={loginWithPassword}>
              <LogIn className="h-4 w-4" aria-hidden="true" />
              Login করে পাঠান
            </Button>
            <Link href="/forgot-password" className="w-fit text-xs font-semibold text-primary hover:underline">
              Password ভুলে গেছেন?
            </Link>
          </div>
        ) : (
          <>
            <p className="text-xs text-muted">Password লাগবে না — ইমেইলে একটা কোড যাবে। কেউ সাড়া দিলে এই ইমেইলেও জানাব।</p>
            <Button type="button" size="lg" fullWidth isLoading={isSending} onClick={send}>
              <Mail className="h-4 w-4" aria-hidden="true" />
              কোড পাঠান
            </Button>
          </>
        )}
      </div>
    );
  }

  return (
    <div data-email-verify className="flex flex-col gap-3">
      <p className="text-sm">
        <span className="font-semibold break-all">{sentTo}</span> এ ৬ সংখ্যার কোড পাঠানো হয়েছে।
      </p>
      <Input id="codeOtp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} label="কোড" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} onKeyDown={enterDoes(verify)} />
      <Button type="button" size="lg" fullWidth isLoading={isVerifying} onClick={verify}>
        {submitLabel}
      </Button>
      <div className="flex flex-wrap justify-between gap-2">
        <Button type="button" variant="ghost" size="sm" disabled={secondsLeft > 0 || isSending} onClick={send}>
          {secondsLeft > 0 ? `আবার পাঠান (${toBanglaNumber(secondsLeft)})` : "আবার পাঠান"}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => setSentTo("")}>
          অন্য ইমেইল
        </Button>
      </div>
    </div>
  );
};

export default EmailCodeLogin;
