import Image from "next/image";
import { APP_NAME, APP_TAGLINE } from "@/lib/brand";
import { cn } from "@/lib/cn";

const MARK = "/images/logo/grihox-mark.png";

// light — গাঢ় পটভূমির জন্য (Sidebar, Footer); চিহ্নটা গাঢ় সবুজ, তাই সাদা ঘরের ভেতরে
// iconOnly — Sidebar ছোট থাকলে শুধু চিহ্ন
const Logo = ({ showTagline = false, light = false, iconOnly = false }) => {
  return (
    <div className="flex items-center gap-2">
      <span className={cn("flex shrink-0 items-center justify-center", light ? "h-10 w-10 rounded-xl bg-white p-1" : "h-9 w-9")}>
        <Image src={MARK} alt="" width={64} height={64} priority className="h-full w-full object-contain" />
      </span>
      {iconOnly ? (
        <span className="sr-only">{APP_NAME}</span>
      ) : (
        <div>
          <p className={cn("text-xl leading-tight font-extrabold tracking-tight", light ? "text-sidebar-foreground" : "text-primary")}>
            Grih<span className={light ? "text-sidebar-accent" : "text-success"}>ox</span>
          </p>
          {showTagline && (
            <p className={cn("text-xs", light ? "text-sidebar-foreground/70" : "text-muted")}>{APP_TAGLINE}</p>
          )}
        </div>
      )}
    </div>
  );
};

export default Logo;
