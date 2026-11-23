"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import MistriAuthShell from "@/components/mistri/MistriAuthShell";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import PasswordInput from "@/components/ui/PasswordInput";
import { setToken } from "@/lib/authStorage";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { useSignInMutation } from "@/redux/features/auth/authApi";

const MistriLoginPage = () => {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [wrongPortal, setWrongPortal] = useState(false);
  const [signIn, { isLoading }] = useSignInMutation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) return toast.error("ইমেইল আর পাসওয়ার্ড দিন");
    setWrongPortal(false);
    try {
      const response = await signIn({ email, password, portal: "mistri" }).unwrap();
      setToken(response.data.token);
      router.replace("/mistri");
    } catch (err) {
      if (err?.data?.code === "EMAIL_NOT_VERIFIED") {
        toast.info("ইমেইলে একটা কোড গেছে — যাচাই করুন");
        router.push(`/mistri/join?verify=${encodeURIComponent(email.trim())}`);
        return;
      }
      if (err?.data?.code === "WRONG_PORTAL_OWNER") return setWrongPortal(true);
      toast.error(getErrorMessage(err, "Login হয়নি। আবার চেষ্টা করুন।"));
    }
  };

  return (
    <MistriAuthShell title="মিস্ত্রি login" subtitle="আপনার প্রোফাইল দেখুন ও বদলান">
      <form data-mistri-login onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Input id="email" type="email" label="ইমেইল" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <PasswordInput id="password" label="পাসওয়ার্ড" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {wrongPortal && (
          <p data-wrong-portal className="rounded-xl border border-warning/40 bg-warning-soft px-3 py-2.5 text-sm text-warning-foreground">
            এটা বাড়ি বা মার্কেটের মালিকের account।{" "}
            <Link href="/login?as=owner" className="font-semibold underline">
              মূল login পাতায় যান
            </Link>
          </p>
        )}
        <Link href="/forgot-password" className="self-end text-sm font-medium text-primary hover:underline">
          পাসওয়ার্ড ভুলে গেছেন?
        </Link>
        <Button type="submit" size="lg" fullWidth isLoading={isLoading}>
          Login
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        নতুন?{" "}
        <Link href="/mistri/join" className="font-semibold text-primary hover:underline">
          বিনামূল্যে account খুলুন
        </Link>
      </p>
    </MistriAuthShell>
  );
};

export default MistriLoginPage;
