"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HardHat, Home, Menu, Truck, Wrench, X } from "lucide-react";
import Button from "@/components/ui/Button";
import LinkButton from "@/components/ui/LinkButton";
import Logo from "@/components/ui/Logo";
import { useAuthToken } from "@/hooks/useAuthToken";
import { cn } from "@/lib/cn";
import { FIND_LINKS, HOME_OF } from "@/lib/portals";
import { useGetMyProfileQuery } from "@/redux/features/auth/authApi";

// ফোনের menu তে প্রতিটার পাশে ছোট icon
const ICONS = { "/to-let": Home, "/find-mistri": Wrench, "/find-vehicle": Truck, "/find-engineer": HardHat };

// public পাতার উপরের menu — To-Let আর তিন ধরনের খোঁজা, প্রতিটা আলাদা পাতা; বড় পর্দায় পাশাপাশি, ছোটতে ☰
const PublicHeader = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const token = useAuthToken();
  // login করা — নিজের জায়গায় ফেরা; গ্রাহকের "আমার বুকিং", বাকিদের নিজের dashboard
  const { data: account } = useGetMyProfileQuery(undefined, { skip: !token });
  const accountType = account?.data?.accountType;
  const homeHref = HOME_OF[accountType] ?? "/dashboard";
  const homeLabel = accountType === "customer" ? "আমার বুকিং" : "Go to Dashboard";

  const closeMenu = () => setIsMenuOpen(false);
  const isActive = (href) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 md:px-6">
        <Link href="/" aria-label="Grihox home" className="shrink-0">
          <Logo />
        </Link>

        <nav data-public-nav className="hidden items-center gap-1 lg:flex">
          {FIND_LINKS.map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? "page" : undefined}
              className={cn("rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors", isActive(href) ? "bg-primary-soft text-primary" : "text-muted hover:text-foreground")}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          {token ? (
            <LinkButton href={homeHref}>{homeLabel}</LinkButton>
          ) : (
            <>
              <LinkButton href="/login" variant="ghost">
                Sign In
              </LinkButton>
              <LinkButton href="/register">Get Started</LinkButton>
            </>
          )}
        </div>

        <Button
          variant="ghost"
          className="lg:hidden"
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen((prev) => !prev)}
        >
          {isMenuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </Button>
      </div>

      {isMenuOpen && (
        <nav data-public-mobile-nav className="flex flex-col gap-1 border-t border-border px-4 py-3 lg:hidden">
          {FIND_LINKS.map(({ label, href }) => {
            const Icon = ICONS[href];
            return (
              <Link
                key={href}
                href={href}
                onClick={closeMenu}
                aria-current={isActive(href) ? "page" : undefined}
                className={cn("flex min-h-11 items-center gap-2.5 rounded-lg px-3 text-sm font-medium", isActive(href) ? "bg-primary-soft text-primary" : "text-foreground hover:bg-primary-soft")}
              >
                <Icon className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                {label}
              </Link>
            );
          })}

          <div className="mt-2 flex flex-col gap-2">
            {token ? (
              <LinkButton href={homeHref} fullWidth onClick={closeMenu}>
                {homeLabel}
              </LinkButton>
            ) : (
              <>
                <LinkButton href="/login" variant="outline" fullWidth onClick={closeMenu}>
                  Sign In
                </LinkButton>
                <LinkButton href="/register" fullWidth onClick={closeMenu}>
                  Get Started
                </LinkButton>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
};

export default PublicHeader;
