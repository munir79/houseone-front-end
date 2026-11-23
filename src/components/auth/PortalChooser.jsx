import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { PORTALS } from "@/lib/portals";

// "আপনি কে?" — account খোলা আর login এর প্রথম ধাপ; যিনি যা বাছবেন, তাঁর নিজের portal
// mode — join বা login; যে portal এখনো চালু হয়নি, সেখানে আগাম নাম লেখানো
const PortalChooser = ({ mode }) => (
  <ul data-portal-chooser className="flex flex-col gap-3">
    {PORTALS.map(({ key, title, hint, icon: Icon, ready, join, login }) => (
      <li key={key}>
        <Link
          href={ready ? (mode === "login" ? login : join) : join}
          data-portal={key}
          className="flex min-h-16 items-center gap-3 rounded-2xl border border-border bg-surface p-3 transition-colors hover:border-primary hover:bg-primary-soft"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-2 text-sm font-semibold">
              {title}
              {!ready && <span className="rounded-full bg-warning-soft px-2 py-0.5 text-xs font-semibold text-warning-foreground">শিগগির · আগাম নাম লেখান</span>}
            </span>
            <span className="block text-xs text-muted">{hint}</span>
          </span>
          <ChevronRight className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
        </Link>
      </li>
    ))}
  </ul>
);

export default PortalChooser;
