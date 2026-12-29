"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PortalBadge } from "@/components/provider/ProviderShell";
import Card from "@/components/ui/Card";
import Logo from "@/components/ui/Logo";
import { getToken } from "@/lib/authStorage";
import { cn } from "@/lib/cn";

// সেবাদাতার login ও account খোলা — বাড়িওয়ালার পাতা থেকে আলাদা, ফোনে সহজ
// perks — [{ icon, text }]; থাকলে বড় পর্দায় পাশে, ফোনে ফর্মের উপরে
const ProviderAuthShell = ({ portal, title, subtitle, perks = null, children }) => {
  const router = useRouter();

  // আগে থেকেই login — portal এ (মালিক হলে সেখান থেকে নিজের জায়গায় যাবেন)
  useEffect(() => {
    if (getToken()) router.replace(portal.base);
  }, [router, portal.base]);

  return (
    <div className="flex min-h-screen flex-col items-center bg-background px-4 py-8">
      <Link href="/" className="flex items-center gap-2" aria-label="Grihox">
        <Logo />
        <PortalBadge portal={portal} />
      </Link>
      <div className={cn("mt-6 grid w-full gap-4", perks ? "max-w-4xl md:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] md:items-start" : "max-w-md")}>
        {perks && (
          <section data-auth-perks className="relative isolate overflow-hidden rounded-2xl bg-linear-to-br from-sidebar via-sidebar to-sidebar-end p-5 text-sidebar-foreground shadow-card md:p-7">
            <div className="absolute -top-16 -right-10 -z-10 h-48 w-48 rounded-full bg-sidebar-accent/15 blur-3xl" aria-hidden="true" />
            <p className="text-sm font-semibold text-sidebar-accent">{portal.portalLabel}</p>
            <ul className="mt-3 flex flex-col gap-2.5 md:gap-3">
              {/* ফোনে প্রথম ৩টা — ফর্ম তাড়াতাড়ি চোখে পড়ে */}
              {perks.map(({ icon: Icon, text }, index) => (
                <li key={text} className={cn("flex items-start gap-3 text-sm", index > 2 && "hidden md:flex")}>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-accent/20 text-sidebar-accent">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="pt-1.5">{text}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
        <Card className="w-full">
          <h1 className="text-xl font-bold">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
          <div className="mt-5">{children}</div>
        </Card>
      </div>
    </div>
  );
};

export default ProviderAuthShell;
