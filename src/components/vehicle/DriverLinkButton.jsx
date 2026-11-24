"use client";

import { useState } from "react";
import { Copy, Link2, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { useCreateDriverLinkMutation } from "@/redux/features/vehicle/vehicleApi";

// চালককে WhatsApp এ — শুধু তাঁর গাড়ির কাজ, login ছাড়া
const driverMessage = ({ driverName, companyName }, link) =>
  `${driverName ? `${driverName} ভাই, ` : ""}${companyName} এর শিফটিংয়ের কাজ এই link এ দেখবেন — তারিখ, ঠিকানা, গ্রাহকের নম্বর। কাজ শেষে "কাজ শেষ" চাপবেন।\n${link}\n\nlink টা কাউকে দেবেন না।`;

// নতুন link বানায় (আগেরটা বন্ধ হয়), তারপর WhatsApp এ পাঠানো বা copy
const DriverLinkButton = ({ vehicleId, label = "চালককে link পাঠান", hasLink = false, size = "sm", variant = "outline" }) => {
  const [createLink, { isLoading }] = useCreateDriverLinkMutation();
  const [sent, setSent] = useState(null);

  const handleCreate = async () => {
    try {
      const result = (await createLink(vehicleId).unwrap()).data;
      setSent({ ...result, link: `${window.location.origin}${result.path}` });
    } catch (err) {
      toast.error(getErrorMessage(err, "link বানানো যায়নি।"));
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(sent.link);
      toast.success("link copy হয়েছে");
    } catch {
      toast.error("copy করা যায়নি");
    }
  };

  return (
    <>
      <Button size={size} variant={variant} isLoading={isLoading} onClick={handleCreate} data-driver-link={vehicleId}>
        <Link2 className="h-4 w-4" aria-hidden="true" />
        {hasLink ? "নতুন link পাঠান" : label}
      </Button>
      {sent && (
        <Modal title="চালকের link তৈরি" onClose={() => setSent(null)}>
          <div className="flex flex-col gap-3">
            <p className="text-sm text-muted">
              {sent.driverName || "চালক"} ({sent.driverPhone}) এই link এ শুধু এই গাড়ির কাজ দেখবেন। আগের কোনো link থাকলে সেটা বন্ধ হয়ে গেছে।
            </p>
            <p data-driver-link-url className="rounded-xl bg-background px-3 py-2 text-sm break-all">
              {sent.link}
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <a
                href={`https://wa.me/88${sent.driverPhone}?text=${encodeURIComponent(driverMessage(sent, sent.link))}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover md:min-h-10"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                WhatsApp এ পাঠান
              </a>
              <Button variant="outline" onClick={handleCopy} className="flex-1">
                <Copy className="h-4 w-4" aria-hidden="true" />
                Copy
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
};

export default DriverLinkButton;
