"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { Bell, ChevronRight, LogOut } from "lucide-react";
import { useProviderPortal } from "@/components/provider/ProviderPortal";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/ui/PageHeader";
import { clearAuth } from "@/lib/authStorage";
import { apiSlice } from "@/redux/api/apiSlice";

// নিচের menu তে যা নেই — নোটিশ, সেটিংস আর শিগগির আসা পাতা; বের হওয়া
const MorePage = () => {
  const portal = useProviderPortal();
  const items = [{ label: "নোটিশ", href: `${portal.base}/notifications`, icon: Bell }, ...portal.nav.filter((item) => !portal.bottomNav.includes(item))];
  const router = useRouter();
  const dispatch = useDispatch();

  const handleLogout = () => {
    clearAuth();
    dispatch(apiSlice.util.resetApiState());
    router.replace(`${portal.base}/login`);
  };

  return (
    <>
      <PageHeader title="আরও" />
      <Card flush className="overflow-hidden">
        <ul data-more-menu className="divide-y divide-border">
          {items.map(({ label, href, icon: Icon, soon }) => {
            const inner = (
              <>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1 text-sm font-semibold">{label}</span>
                {soon ? <span className="rounded-full bg-background px-2 py-0.5 text-xs font-semibold text-muted">শিগগির</span> : <ChevronRight className="h-4 w-4 text-muted" aria-hidden="true" />}
              </>
            );
            return (
              <li key={href}>
                {soon ? (
                  <div aria-disabled="true" className="flex min-h-14 items-center gap-3 px-4 opacity-70">
                    {inner}
                  </div>
                ) : (
                  <Link href={href} className="flex min-h-14 items-center gap-3 px-4 hover:bg-primary-soft">
                    {inner}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </Card>

      <Card className="flex flex-col gap-1">
        <h2 className="text-base font-bold">Subscription</h2>
        <p className="text-sm text-muted">এখন সম্পূর্ণ বিনামূল্যে। দাম ঠিক হলে আগে থেকে জানানো হবে।</p>
      </Card>

      <Button variant="outline" className="w-full sm:w-fit" onClick={handleLogout}>
        <LogOut className="h-4 w-4" aria-hidden="true" />
        বের হন
      </Button>
    </>
  );
};

export default MorePage;
