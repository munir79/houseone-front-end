"use client";

import { Lock, Sparkles } from "lucide-react";
import LinkButton from "@/components/ui/LinkButton";
import { useProviderPortal } from "@/components/provider/ProviderPortal";

const TEXT = {
  en: { title: (feature) => `${feature} is a Pro feature`, cta: "See plans", note: "Your public profile, ratings and search ranking keep working." },
  bn: { title: (feature) => `${feature} — শুধু Pro তে`, cta: "package দেখুন", note: "আপনার public profile, রেটিং আর খোঁজার ক্রম আগের মতোই চলে।" },
};

// Free package এ বন্ধ পাতা — উপরে upgrade card, নিচে ঝাপসা নমুনা (আসল তথ্য আনা হয় না)
const ProLock = ({ feature, description, children }) => {
  const portal = useProviderPortal();
  const { data } = portal.useProfile();
  const text = TEXT[portal.lang ?? "bn"] ?? TEXT.bn;
  if (data?.data?.plan !== "free") return children;

  return (
    <div data-pro-lock={feature} className="relative flex flex-col gap-4">
      <section className="relative z-10 flex flex-col items-center gap-3 rounded-3xl bg-linear-to-br from-primary to-sidebar px-6 py-8 text-center text-sidebar-foreground shadow-card">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sidebar-accent/20 text-sidebar-accent">
          <Lock className="h-6 w-6" aria-hidden="true" />
        </span>
        <h1 className="text-xl font-bold">{text.title(feature)}</h1>
        <p className="max-w-md text-sm text-sidebar-foreground/85">{description}</p>
        <LinkButton href={`${portal.base}/plan`} className="bg-sidebar-accent text-sidebar hover:bg-sidebar-accent/90">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          {text.cta}
        </LinkButton>
        <p className="text-xs text-sidebar-foreground/70">{text.note}</p>
      </section>
      {/* কী পাবেন তার ঝাপসা নমুনা */}
      <div aria-hidden="true" className="pointer-events-none grid grid-cols-1 gap-3 opacity-60 blur-[3px] select-none sm:grid-cols-3">
        {[0, 1, 2].map((index) => (
          <div key={index} className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card">
            <div className="h-3 w-1/2 rounded-full bg-primary-soft" />
            <div className="h-8 w-2/3 rounded-lg bg-primary/20" />
            <div className="flex h-16 items-end gap-1.5">
              {[40, 70, 55, 90, 65, 80].map((height, bar) => (
                <span key={bar} className="flex-1 rounded-t bg-primary/30" style={{ height: `${height - index * 8}%` }} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProLock;
