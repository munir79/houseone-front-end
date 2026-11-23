"use client";

import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { QRCodeSVG } from "qrcode.react";
import { Copy, LogOut, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { clearAuth } from "@/lib/authStorage";
import { mistriPath, workNames } from "@/lib/mistriOptions";
import { apiSlice } from "@/redux/api/apiSlice";
import { useGetMyMistriProfileQuery } from "@/redux/features/mistri/mistriApi";

// আরও — নিজের public পাতার link ও QR (ভিজিটিং কার্ডে), subscription, বের হওয়া
const MistriMorePage = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const { data } = useGetMyMistriProfileQuery();
  const profile = data?.data;
  if (!profile) return null;

  const link = `${window.location.origin}${mistriPath(profile)}`;
  const shareText = `${profile.name} — ${workNames(profile.workTypes)}\n${profile.areaName}\nHouseOne এ দেখুন: ${link}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      toast.success("link copy হয়েছে");
    } catch {
      toast.error("copy করা যায়নি");
    }
  };

  const handleLogout = () => {
    clearAuth();
    dispatch(apiSlice.util.resetApiState());
    router.replace("/mistri/login");
  };

  return (
    <>
      <h1 className="text-xl font-bold">আরও</h1>

      <Card className="flex flex-col gap-3">
        <h2 className="text-base font-bold">আপনার পাতা</h2>
        <p className="text-sm text-muted">এই link বা QR গ্রাহককে দিন, ফেসবুকে দিন, বা ভিজিটিং কার্ডে ছাপুন।</p>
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
                WhatsApp-এ পাঠান
              </a>
            </div>
          </div>
        </div>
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

export default MistriMorePage;
