"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2, MessageCircle, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/cn";
import { whatsappLink } from "@/lib/mistriOptions";
import { PROVIDER_PUBLIC_APIS } from "@/lib/providerPublicApis";

// নম্বর চাপলে তবেই আসে — script দিয়ে সবার নম্বর তোলা আটকাতে
// kind — "mistri" বা "vehicle"; message — WhatsApp এ আগে থেকে লেখা (না দিলে সাধারণ সালাম)
// source — কোথা থেকে (profile, project, search, compare, team); project — প্রকল্পের পাতা হলে তার code
// requestHref — Free package: নম্বর দেখা যায় না, এই link এ কাজ পাঠানো যায় (সাড়া দিলে দুজনে নম্বর পান)
const ProviderContact = ({ kind = "mistri", code, name, message, compact = false, source = "profile", project = null, requestHref = null }) => {
  const [busy, setBusy] = useState(null);

  const open = async (via) => {
    setBusy(via);
    try {
      const contact = await PROVIDER_PUBLIC_APIS[kind].reveal(code, via, { source, project });
      if (via === "call") window.location.href = `tel:${contact.phone}`;
      else window.open(whatsappLink(contact.whatsapp, message || `আসসালামু আলাইকুম ${name}, Grihox থেকে দেখে যোগাযোগ করছি।`), "_blank", "noopener");
    } catch (err) {
      toast.error(err.message || "নম্বর আনা যায়নি। আবার চেষ্টা করুন।");
    } finally {
      setBusy(null);
    }
  };

  const base = cn("inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl font-semibold transition-colors disabled:opacity-60", compact ? "min-h-11 px-3 text-sm md:min-h-9" : "min-h-12 px-4 text-base");
  if (requestHref) {
    return (
      <div data-mistri-contact data-contact-request className="flex flex-col gap-1">
        <Link href={requestHref} className={cn(base, "bg-primary text-primary-foreground hover:bg-primary-hover")}>
          <Send className="h-4 w-4" aria-hidden="true" />
          অনুরোধ পাঠান
        </Link>
        {!compact && <p className="text-center text-xs text-muted">কাজটা লিখে পাঠান — সাড়া দিলে দুজনে নম্বর পাবেন</p>}
      </div>
    );
  }
  return (
    <div data-mistri-contact className="flex gap-2">
      <button type="button" onClick={() => open("call")} disabled={Boolean(busy)} className={cn(base, "bg-primary text-primary-foreground hover:bg-primary-hover")}>
        {busy === "call" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Phone className="h-4 w-4" aria-hidden="true" />}
        Call
      </button>
      <button type="button" onClick={() => open("whatsapp")} disabled={Boolean(busy)} className={cn(base, "border border-border bg-surface text-foreground hover:bg-background")}>
        {busy === "whatsapp" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <MessageCircle className="h-4 w-4 text-success" aria-hidden="true" />}
        WhatsApp
      </button>
    </div>
  );
};

export default ProviderContact;
