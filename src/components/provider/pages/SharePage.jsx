"use client";

import { QRCodeSVG } from "qrcode.react";
import { Copy, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/ui/PageHeader";
import { useProviderPortal } from "@/components/provider/ProviderPortal";
import { textPicker } from "@/lib/portals/portalText";

// শেয়ার — নিজের public পাতার link ও QR (ভিজিটিং কার্ডে, ফেসবুকে); children — portal এর বাড়তি অংশ (যেমন ইঞ্জিনিয়ারের brochure)
const SharePage = ({ children = null }) => {
  const portal = useProviderPortal();
  const t = textPicker(portal.lang);
  const { data } = portal.useProfile();
  const profile = data?.data;
  if (!profile) return null;

  const link = `${window.location.origin}${portal.publicPath(profile)}`;
  const shareText = portal.shareText(profile, link);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      toast.success(t("link copy হয়েছে", "Link copied"));
    } catch {
      toast.error(t("copy করা যায়নি", "Could not copy"));
    }
  };

  return (
    <>
      <PageHeader title={t("শেয়ার ও QR", "Share & QR")} description={t("যত বেশি মানুষ আপনার পাতা দেখবেন, তত বেশি কাজ।", "The more people see your page, the more work you get.")} />

      <Card className="flex flex-col gap-3">
        <h2 className="text-base font-bold">{t("আপনার পাতা", "Your page")}</h2>
        <p className="text-sm text-muted">{t("এই link বা QR গ্রাহককে দিন, ফেসবুকে দিন, বা ভিজিটিং কার্ডে ছাপুন।", "Give this link or QR code to clients, post it on Facebook, or print it on your visiting card.")}</p>
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start">
          <div className="rounded-xl border border-border bg-white p-3">
            <QRCodeSVG data-mistri-qr value={link} size={132} />
          </div>
          <div className="flex w-full min-w-0 flex-col gap-2">
            <p data-mistri-link className="rounded-lg bg-background px-3 py-2 font-mono text-xs break-all select-all">
              {link}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={handleCopy}>
                <Copy className="h-4 w-4" aria-hidden="true" />
                Copy
              </Button>
              <a href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-border px-3 text-sm font-semibold hover:bg-primary-soft md:min-h-9">
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                {t("WhatsApp-এ পাঠান", "Send on WhatsApp")}
              </a>
            </div>
          </div>
        </div>
      </Card>
      {children}
    </>
  );
};

export default SharePage;
