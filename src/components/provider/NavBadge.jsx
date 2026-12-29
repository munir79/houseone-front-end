import { cn } from "@/lib/cn";
import { portalNumber, portalText } from "@/lib/portals/portalText";

// menu এর লাল সংখ্যা — নতুন কাজ বা খবর; ৯ এর বেশি হলে "৯+"; dot — শুধু লাল বিন্দু (ছোট sidebar)
const NavBadge = ({ count, dot = false, className, lang }) => {
  if (!count) return null;
  if (dot) return <span data-nav-badge={count} aria-hidden="true" className={cn("h-2.5 w-2.5 rounded-full bg-danger ring-2 ring-sidebar", className)} />;
  return (
    <span data-nav-badge={count} aria-hidden="true" className={cn("inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1.5 text-[11px] leading-none font-bold text-white", className)}>
      {count > 9 ? `${portalNumber(lang, 9)}+` : portalNumber(lang, count)}
    </span>
  );
};

// পর্দা পড়ার যন্ত্রের জন্য — "নতুন কাজ, ৩টা নতুন"
export const badgeLabel = (label, count, lang) => (count ? portalText(lang).newCount(label, count) : label);

export default NavBadge;
