"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import ProviderAuthShell from "@/components/provider/ProviderAuthShell";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import PasswordInput from "@/components/ui/PasswordInput";
import { setToken } from "@/lib/authStorage";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { WRONG_PORTALS, WRONG_PORTALS_EN } from "@/lib/portals";
import { textPicker } from "@/lib/portals/portalText";
import { useSignInMutation } from "@/redux/features/auth/authApi";

// সেবাদাতার login — portal এর config দিয়ে; অন্য ধরনের account হলে ঠিক জায়গার link
const ProviderLogin = ({ portal, title, subtitle }) => {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [wrongPortal, setWrongPortal] = useState(null);
  const [signIn, { isLoading }] = useSignInMutation();
  const t = textPicker(portal.lang);
  const wrongPortals = portal.lang === "en" ? WRONG_PORTALS_EN : WRONG_PORTALS;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) return toast.error(t("ইমেইল আর পাসওয়ার্ড দিন", "Enter your email and password"));
    setWrongPortal(null);
    try {
      const response = await signIn({ email, password, portal: portal.accountType }).unwrap();
      setToken(response.data.token);
      router.replace(portal.base);
    } catch (err) {
      if (err?.data?.code === "EMAIL_NOT_VERIFIED") {
        toast.info(t("ইমেইলে একটা কোড গেছে — যাচাই করুন", "We emailed you a code — verify your email"));
        router.push(`${portal.base}/join?verify=${encodeURIComponent(email.trim())}`);
        return;
      }
      if (wrongPortals[err?.data?.code]) return setWrongPortal(wrongPortals[err.data.code]);
      toast.error(getErrorMessage(err, t("Login হয়নি। আবার চেষ্টা করুন।", "Could not log in. Please try again.")));
    }
  };

  return (
    <ProviderAuthShell portal={portal} title={title} subtitle={subtitle}>
      <form data-mistri-login onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Input id="email" type="email" label={t("ইমেইল", "Email")} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <PasswordInput id="password" label={t("পাসওয়ার্ড", "Password")} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {wrongPortal && (
          <p data-wrong-portal className="rounded-xl border border-warning/40 bg-warning-soft px-3 py-2.5 text-sm text-warning-foreground">
            {wrongPortal.text}{" "}
            <Link href={wrongPortal.link} className="font-semibold underline">
              {wrongPortal.action}
            </Link>
          </p>
        )}
        <Link href={`/forgot-password?back=${encodeURIComponent(`${portal.base}/login`)}`} className="self-end text-sm font-medium text-primary hover:underline">
          {t("পাসওয়ার্ড ভুলে গেছেন?", "Forgot password?")}
        </Link>
        <Button type="submit" size="lg" fullWidth isLoading={isLoading}>
          {t("Login", "Log in")}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        {t("নতুন?", "New here?")}{" "}
        <Link href={`${portal.base}/join`} className="font-semibold text-primary hover:underline">
          {t("বিনামূল্যে account খুলুন", "Create a free account")}
        </Link>
      </p>
    </ProviderAuthShell>
  );
};

export default ProviderLogin;
