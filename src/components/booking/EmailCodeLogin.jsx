"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Mail } from "lucide-react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { setToken } from "@/lib/authStorage";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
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
  const [usePassword, setUsePassword] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [requestCode, { isLoading: isSending }] = useRequestEmailCodeMutation();
  const [verifyCode, { isLoading: isVerifying }] = useVerifyEmailCodeMutation();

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
    try {
      await requestCode({ email: address, name, phone }).unwrap();
      setSentTo(address.toLowerCase());
      setSecondsLeft(RESEND_SECONDS);
      toast.success("ইমেইলে কোড পাঠানো হয়েছে");
    } catch (err) {
      if (err?.data?.code === "USE_PASSWORD") return setUsePassword(true);
      toast.error(getErrorMessage(err, "কোড পাঠানো যায়নি।"));
    }
  };

  const verify = async () => {
    if (otp.trim().length !== 6) return toast.error("৬ সংখ্যার কোড দিন");
    try {
      const response = await verifyCode({ email: sentTo, otp: otp.trim() }).unwrap();
      setToken(response.data.token);
      initSocket(response.data.token);
      onDone?.(response.data.token);
    } catch (err) {
      toast.error(getErrorMessage(err, "কোড মেলেনি।"));
    }
  };

  if (!sentTo) {
    return (
      <div data-email-code className="flex flex-col gap-3">
        <Input id="codeEmail" type="email" autoComplete="email" label="আপনার ইমেইল" placeholder="name@gmail.com" value={email} onChange={(e) => setEmail(e.target.value)} onKeyDown={enterDoes(send)} />
        <p className="text-xs text-muted">Password লাগবে না — ইমেইলে একটা কোড যাবে। বিড এলে এই ইমেইলেও জানাব।</p>
        {usePassword && (
          <p data-use-password className="rounded-xl border border-warning/40 bg-warning-soft px-3 py-2.5 text-sm text-warning-foreground">
            এই ইমেইলে আগে থেকে Grihox account আছে।{" "}
            <Link href="/login?as=owner" className="font-semibold underline">
              password দিয়ে login করুন
            </Link>
            , তারপর এই পাতায় ফিরে আসুন — লেখা থেকে যাবে।
          </p>
        )}
        <Button type="button" size="lg" fullWidth isLoading={isSending} onClick={send}>
          <Mail className="h-4 w-4" aria-hidden="true" />
          কোড পাঠান
        </Button>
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
