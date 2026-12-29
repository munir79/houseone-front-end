"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Compass, Home, Menu, X } from "lucide-react";
import Button from "@/components/ui/Button";
import LinkButton from "@/components/ui/LinkButton";
import Logo from "@/components/ui/Logo";
import { useAuthToken } from "@/hooks/useAuthToken";
import { cn } from "@/lib/cn";
import { HOME_OF } from "@/lib/portals";
import { EXPLORE_MENU, FIND_NAV, TOLET_MENU, isPathActive } from "@/lib/publicNav";
import { useGetMyProfileQuery } from "@/redux/features/auth/authApi";

// mouse সরিয়ে menu তে নামার সময়টুকু — এর মধ্যে বন্ধ হয় না
const CLOSE_DELAY_MS = 160;
const TOLET_PATHS = TOLET_MENU.map(({ href }) => href);
const EXPLORE_PATHS = EXPLORE_MENU.flatMap(({ links }) => links.map(({ href }) => href));

const topClass = (isActive) => cn("inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors", isActive ? "bg-primary-soft text-primary" : "text-muted hover:text-foreground");

// menu এর একটা link — তৈরি না হওয়া পাতা চাপা যায় না, "Soon" লেখা
const MenuLink = ({ link, onPick, isActive, rich = false }) => {
  const Icon = link.icon;
  const body = (
    <>
      {Icon && (
        <span className={cn("flex shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary", rich ? "h-10 w-10" : "h-8 w-8")}>
          <Icon className={rich ? "h-5 w-5" : "h-4 w-4"} aria-hidden="true" />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-foreground">{link.label}</span>
        {link.text && <span className="block text-xs text-muted">{link.text}</span>}
      </span>
      {link.soon && <span className="shrink-0 rounded-full bg-canvas px-2 py-0.5 text-[11px] font-semibold text-muted">Soon</span>}
    </>
  );
  const classes = "flex min-h-11 items-center gap-3 rounded-xl px-2.5 py-2";
  if (link.soon) {
    return (
      <span role="menuitem" aria-disabled="true" data-nav-soon className={cn(classes, "cursor-not-allowed opacity-60")}>
        {body}
      </span>
    );
  }
  return (
    <Link href={link.href} role="menuitem" onClick={onPick} aria-current={isActive ? "page" : undefined} className={cn(classes, "transition-colors hover:bg-primary-soft", isActive && "bg-primary-soft")}>
      {body}
    </Link>
  );
};

// উপরের menu থেকে নামা প্যানেল — mouse রাখলে খোলে, চাপলেও; Esc বা বাইরে চাপলে বন্ধ
const Dropdown = ({ id, label, isActive, open, setOpen, panelClass, children }) => {
  const timer = useRef(null);
  const isOpen = open === id;
  const show = () => {
    clearTimeout(timer.current);
    setOpen(id);
  };
  const hide = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen((current) => (current === id ? null : current)), CLOSE_DELAY_MS);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <div className="relative" onMouseEnter={show} onMouseLeave={hide} data-nav-menu={id}>
      <button type="button" aria-expanded={isOpen} aria-haspopup="menu" onClick={() => setOpen(isOpen ? null : id)} className={topClass(isActive || isOpen)}>
        {label}
        <ChevronDown className={cn("h-4 w-4 transition-transform", isOpen && "rotate-180")} aria-hidden="true" />
      </button>
      {isOpen && (
        <div role="menu" data-nav-panel={id} className={cn("absolute top-full right-0 z-50 pt-2", panelClass)}>
          <div className="rounded-2xl border border-border bg-surface p-3 shadow-2xl">{children}</div>
        </div>
      )}
    </div>
  );
};

// ফোনের menu এর ভাগ — চাপলে খোলে/বন্ধ হয়
const MobileGroup = ({ id, label, icon: Icon, isOpen, onToggle, children }) => (
  <div data-mobile-group={id}>
    <button type="button" aria-expanded={isOpen} onClick={onToggle} className="flex min-h-11 w-full items-center gap-2.5 rounded-lg px-3 text-sm font-medium text-foreground hover:bg-primary-soft">
      <Icon className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
      <span className="flex-1 text-left">{label}</span>
      <ChevronDown className={cn("h-4 w-4 text-muted transition-transform", isOpen && "rotate-180")} aria-hidden="true" />
    </button>
    {isOpen && <div className="flex flex-col gap-1 pb-2 pl-3">{children}</div>}
  </div>
);

// public পাতার উপরের menu — Engineers, Pickup, Mistri, তারপর To-Let ▾ আর Explore ▾; ১২৮০ থেকে পাশাপাশি, ছোটতে ☰
const PublicHeader = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [open, setOpen] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(null);
  const navRef = useRef(null);
  const pathname = usePathname();
  const token = useAuthToken();
  // login করা — নিজের জায়গায় ফেরা; গ্রাহকের "আমার বুকিং", বাকিদের নিজের dashboard
  const { data: account } = useGetMyProfileQuery(undefined, { skip: !token });
  const accountType = account?.data?.accountType;
  const homeHref = HOME_OF[accountType] ?? "/dashboard";
  const homeLabel = accountType === "customer" ? "আমার বুকিং" : "Go to Dashboard";
  const isActive = (href) => isPathActive(pathname, href);

  // Esc বা menu এর বাইরে চাপলে বন্ধ
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === "Escape" && setOpen(null);
    const onPointer = (event) => !navRef.current?.contains(event.target) && setOpen(null);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const closeAll = () => {
    setOpen(null);
    setIsMenuOpen(false);
    setMobileOpen(null);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 md:px-6">
        <Link href="/" aria-label="Grihox home" className="shrink-0">
          <Logo />
        </Link>

        <nav ref={navRef} data-public-nav className="hidden items-center gap-1 xl:flex">
          {FIND_NAV.map(({ label, href }) => (
            <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined} className={topClass(isActive(href))}>
              {label}
            </Link>
          ))}
          <Dropdown id="tolet" label="To-Let" isActive={TOLET_PATHS.some(isActive)} open={open} setOpen={setOpen} panelClass="w-80">
            <div className="flex flex-col gap-1">
              {TOLET_MENU.map((link) => (
                <MenuLink key={link.href} link={link} rich isActive={isActive(link.href)} onPick={closeAll} />
              ))}
            </div>
          </Dropdown>
          <Dropdown id="explore" label="Explore" isActive={EXPLORE_PATHS.some(isActive)} open={open} setOpen={setOpen} panelClass="w-[min(54rem,calc(100vw-2rem))]">
            <div className="grid grid-cols-3 gap-4">
              {EXPLORE_MENU.map(({ title, links }) => (
                <div key={title} className="flex flex-col gap-1">
                  <p className="px-2.5 pb-1 text-xs font-bold tracking-wide text-muted uppercase">{title}</p>
                  {links.map((link) => (
                    <MenuLink key={link.href} link={link} isActive={isActive(link.href)} onPick={closeAll} />
                  ))}
                </div>
              ))}
            </div>
          </Dropdown>
        </nav>

        <div className="hidden shrink-0 items-center gap-2 xl:flex">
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

        <Button variant="ghost" className="xl:hidden" aria-label={isMenuOpen ? "Close menu" : "Open menu"} aria-expanded={isMenuOpen} onClick={() => setIsMenuOpen((prev) => !prev)}>
          {isMenuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </Button>
      </div>

      {isMenuOpen && (
        <nav data-public-mobile-nav className="flex max-h-[calc(100dvh-4.5rem)] flex-col gap-1 overflow-y-auto border-t border-border px-4 py-3 xl:hidden">
          {FIND_NAV.map(({ label, href, icon: Icon }) => (
            <Link key={href} href={href} onClick={closeAll} aria-current={isActive(href) ? "page" : undefined} className={cn("flex min-h-11 items-center gap-2.5 rounded-lg px-3 text-sm font-medium", isActive(href) ? "bg-primary-soft text-primary" : "text-foreground hover:bg-primary-soft")}>
              <Icon className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
              {label}
            </Link>
          ))}
          <MobileGroup id="tolet" label="To-Let" icon={Home} isOpen={mobileOpen === "tolet"} onToggle={() => setMobileOpen((current) => (current === "tolet" ? null : "tolet"))}>
            {TOLET_MENU.map((link) => (
              <MenuLink key={link.href} link={link} isActive={isActive(link.href)} onPick={closeAll} />
            ))}
          </MobileGroup>
          <MobileGroup id="explore" label="Explore" icon={Compass} isOpen={mobileOpen === "explore"} onToggle={() => setMobileOpen((current) => (current === "explore" ? null : "explore"))}>
            {EXPLORE_MENU.map(({ title, links }) => (
              <div key={title} className="flex flex-col gap-1 pt-1">
                <p className="px-2.5 text-xs font-bold tracking-wide text-muted uppercase">{title}</p>
                {links.map((link) => (
                  <MenuLink key={link.href} link={link} isActive={isActive(link.href)} onPick={closeAll} />
                ))}
              </div>
            ))}
          </MobileGroup>

          <div className="mt-2 flex flex-col gap-2">
            {token ? (
              <LinkButton href={homeHref} fullWidth onClick={closeAll}>
                {homeLabel}
              </LinkButton>
            ) : (
              <>
                <LinkButton href="/login" variant="outline" fullWidth onClick={closeAll}>
                  Sign In
                </LinkButton>
                <LinkButton href="/register" fullWidth onClick={closeAll}>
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
