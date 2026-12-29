"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { Bell, ChevronRight, LogOut } from "lucide-react";
import { useProviderPortal } from "@/components/provider/ProviderPortal";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import NavBadge from "@/components/provider/NavBadge";
import PageHeader from "@/components/ui/PageHeader";
import { clearAuth } from "@/lib/authStorage";
import { groupNav } from "@/lib/portals/navGroups";
import { portalText } from "@/lib/portals/portalText";
import { apiSlice } from "@/redux/api/apiSlice";

const MenuRow = ({ label, href, icon: Icon, soon, count, lang }) => {
  const inner = (
    <>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
        <Icon className="h-4.5 w-4.5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1 text-sm font-semibold">{label}</span>
      <NavBadge count={count} lang={lang} />
      {soon ? <span className="rounded-full bg-background px-2 py-0.5 text-xs font-semibold text-muted">{portalText(lang).soon}</span> : <ChevronRight className="h-4 w-4 text-muted" aria-hidden="true" />}
    </>
  );
  return (
    <li>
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
};

// নিচের menu তে যা নেই — নোটিশ আর বাকি পাতা, sidebar এর মতো ভাগ করে; বের হওয়া
const MorePage = () => {
  const portal = useProviderPortal();
  const text = portalText(portal.lang);
  const rest = portal.nav.filter((item) => !portal.bottomNav.includes(item));
  const groups = [{ key: "notice", label: "", items: [{ label: text.notices, href: `${portal.base}/notifications`, icon: Bell }] }, ...groupNav(rest, portal.lang)];
  const router = useRouter();
  const dispatch = useDispatch();

  const handleLogout = () => {
    clearAuth();
    dispatch(apiSlice.util.resetApiState());
    router.replace(`${portal.base}/login`);
  };

  return (
    <>
      <PageHeader title={text.more} />
      <div data-more-menu className="flex flex-col gap-4">
        {groups.map(({ key, label, items }) => (
          <section key={key ?? "main"} data-more-group={key ?? "main"} className="flex flex-col gap-1.5">
            {label && <h2 className="px-1 text-xs font-semibold text-muted">{label}</h2>}
            <Card flush className="overflow-hidden">
              <ul className="divide-y divide-border">
                {items.map((item) => (
                  <MenuRow key={item.href} {...item} count={portal.badges?.[item.badgeKey] ?? 0} lang={portal.lang} />
                ))}
              </ul>
            </Card>
          </section>
        ))}
      </div>

      <Card className="flex flex-col gap-1">
        <h2 className="text-base font-bold">Subscription</h2>
        <p className="text-sm text-muted">{text.subscriptionText}</p>
      </Card>

      <Button variant="outline" className="w-full sm:w-fit" onClick={handleLogout}>
        <LogOut className="h-4 w-4" aria-hidden="true" />
        {text.logout}
      </Button>
    </>
  );
};

export default MorePage;
