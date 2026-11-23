"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import PortalChooser from "@/components/auth/PortalChooser";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import PasswordInput from "@/components/ui/PasswordInput";
import { setToken } from "@/lib/authStorage";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { WRONG_PORTALS } from "@/lib/portals";
import { useSignInMutation } from "@/redux/features/auth/authApi";
import { landingPath } from "@/lib/navigation";

// বাড়ি, মার্কেট বা সমিতির মালিকের login
const OwnerLoginForm = () => {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [wrongPortal, setWrongPortal] = useState(null);

  const [signIn, { isLoading }] = useSignInMutation();

  const validate = () => {
    const newErrors = {};
    if (!email.trim()) newErrors.email = "Email is required";
    if (!password) newErrors.password = "Password is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setWrongPortal(null);
      const response = await signIn({ email, password, portal: "owner" }).unwrap();
      setToken(response.data.token);
      toast.success("Login successful!");
      router.replace(landingPath());
    } catch (err) {
      if (err?.data?.code === "EMAIL_NOT_VERIFIED") {
        toast.info("We sent an OTP to your email. Please verify it first.");
        router.push(`/verify-email?email=${encodeURIComponent(email.trim())}`);
        return;
      }
      // মিস্ত্রি বা গাড়িওয়ালার account — তাঁদের portal আলাদা
      if (WRONG_PORTALS[err?.data?.code]) {
        setWrongPortal(WRONG_PORTALS[err.data.code]);
        return;
      }
      toast.error(getErrorMessage(err, "Login failed. Please try again."));
    }
  };

  return (
    <div>
      <div className="mb-6">
        <Link href="/login" className="mb-3 flex w-fit items-center gap-1 text-sm font-medium text-primary hover:underline">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          অন্য ধরনের account
        </Link>
        <h1 className="text-2xl font-bold">Welcome back</h1>
        <p className="mt-1 text-sm text-muted">Sign in to your Grihox account</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Input
          id="email"
          type="email"
          label="Email"
          placeholder="you@example.com"
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setErrors(({ email: removed, ...rest }) => rest);
          }}
          error={errors.email}
        />
        <PasswordInput
          id="password"
          label="Password"
          placeholder="••••••••"
          autoComplete="current-password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setErrors(({ password: removed, ...rest }) => rest);
          }}
          error={errors.password}
        />

        {wrongPortal && (
          <p data-wrong-portal className="rounded-xl border border-warning/40 bg-warning-soft px-3 py-2.5 text-sm text-warning-foreground">
            {wrongPortal.text}{" "}
            <Link href={wrongPortal.link} className="font-semibold underline">
              {wrongPortal.action}
            </Link>
          </p>
        )}

        <Link href="/forgot-password" className="self-end text-sm font-medium text-primary hover:underline">
          Forgot your password?
        </Link>

        <Button type="submit" size="lg" fullWidth isLoading={isLoading}>
          Sign In
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Don&apos;t have an account?{" "}
        <Link href="/register?as=owner" className="font-medium text-primary hover:underline">
          Sign up
        </Link>
      </p>
    </div>
  );
};

// প্রথমে "আপনি কে?" — মালিক হলে এখানেই login, মিস্ত্রি নিজের portal এ
const LoginChooser = () => {
  const searchParams = useSearchParams();
  if (searchParams.get("as") === "owner") return <OwnerLoginForm />;
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Welcome back</h1>
        <p className="mt-1 text-sm text-muted">কোন account এ login করবেন?</p>
      </div>
      <PortalChooser mode="login" />
      <p className="mt-6 text-center text-sm text-muted">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-medium text-primary hover:underline">
          Sign up
        </Link>
      </p>
    </div>
  );
};

const LoginPage = () => (
  <Suspense>
    <LoginChooser />
  </Suspense>
);

export default LoginPage;
