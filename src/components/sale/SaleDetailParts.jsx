"use client";

import { useEffect, useRef, useState } from "react";
import { Copy, Flag, MessageCircle, Phone, QrCode, Share2 } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import Textarea from "@/components/ui/Textarea";
import { formatPhone, whatsappLink } from "@/lib/listingOptions";
import { reportSale, revealSaleContact, trackSaleView } from "@/lib/publicSale";
import { SALE_REPORT_REASONS, saleContactMessage, saleShareText } from "@/lib/saleOptions";

const pageUrl = () => window.location.href.split(/[?#]/)[0];

// পাতা খুললে একবার — Server নিজেই একজনকে একবারই গোনে
export const SaleViewTracker = ({ code }) => {
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    trackSaleView(code);
  }, [code]);
  return null;
};

// নম্বর চাপলে তবেই আসে (গোনা হয়) — মোবাইলে সাথে সাথে কল বা WhatsApp, Desktop এ নম্বর দেখায়
const useContact = (post) => {
  const [revealed, setRevealed] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const open = async (via) => {
    // WhatsApp এর জন্য আগেই নতুন tab — অপেক্ষার পরে খুললে Browser আটকায়
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    const tab = via === "whatsapp" && !isTouch ? window.open("", "_blank") : null;
    try {
      let number = revealed?.phone;
      if (!number) {
        setIsLoading(true);
        const contact = await revealSaleContact(post.code);
        number = contact.phone;
        setRevealed(contact);
      }
      const url = via === "call" ? `tel:${number}` : whatsappLink(number, saleContactMessage(post, pageUrl()));
      if (tab) {
        tab.opener = null;
        tab.location.href = url;
      } else if (via === "whatsapp" || isTouch) {
        window.location.href = url;
      }
    } catch (err) {
      tab?.close();
      toast.error(err.status === 410 ? "এই পোস্ট আর চালু নেই" : "নম্বর আনা যায়নি। আবার চেষ্টা করুন।");
    } finally {
      setIsLoading(false);
    }
  };

  return { phone: revealed?.phone ?? null, isLoading, open };
};

const ContactButtons = ({ contact, compact = false }) => (
  <div className="grid grid-cols-2 gap-2">
    <Button size={compact ? "md" : "lg"} data-sale-contact="call" onClick={() => contact.open("call")} isLoading={contact.isLoading}>
      {!contact.isLoading && <Phone className="h-4 w-4" aria-hidden="true" />}
      কল করুন
    </Button>
    <Button size={compact ? "md" : "lg"} variant="accent" data-sale-contact="whatsapp" onClick={() => contact.open("whatsapp")} disabled={contact.isLoading}>
      <MessageCircle className="h-4 w-4" aria-hidden="true" />
      WhatsApp
    </Button>
  </div>
);

// যোগাযোগ — বড় পর্দায় পাশে, মোবাইলে নিচে আটকানো বোতাম
export const SaleContactPanel = ({ post }) => {
  const contact = useContact(post);
  return (
    <>
      <div data-sale-contact-panel className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card">
        <div>
          <p className="text-xs text-muted">
            {post.kind === "buy" ? "যিনি কিনতে চান" : "বিক্রেতা"}
            {post.contactName && `: ${post.contactName}`}
          </p>
          <p data-sale-phone className="text-lg font-bold tabular-nums">
            {contact.phone ? (
              <a href={`tel:${contact.phone}`} className="hover:underline">
                {formatPhone(contact.phone)}
              </a>
            ) : (
              post.maskedPhone
            )}
          </p>
        </div>
        <ContactButtons contact={contact} />
        <p className="text-xs text-muted">{post.kind === "buy" ? "Grihox কোনো কমিশন নেয় না। সরাসরি কথা বলুন।" : "জমি ও কাগজ নিজে দেখে, যাচাই করে তবেই টাকা দিন। আগে টাকা চাইলে রিপোর্ট করুন।"}</p>
      </div>
      <div data-sale-sticky className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
        <ContactButtons contact={contact} compact />
      </div>
    </>
  );
};

// শেয়ার — মোবাইলে ফোনের Share, নাহলে WhatsApp, Facebook, Copy, আর QR (ছাপিয়ে সাইনবোর্ডে লাগানো যায়)
export const SaleShareButton = ({ post }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isQrOpen, setIsQrOpen] = useState(false);
  const boxRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    const close = (event) => !boxRef.current?.contains(event.target) && setIsOpen(false);
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [isOpen]);

  const openShare = (url) => {
    window.open(url, "_blank", "noopener,width=600,height=560");
    setIsOpen(false);
  };
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(pageUrl());
      toast.success("Link copy হয়েছে");
    } catch {
      toast.error("Copy হয়নি");
    }
    setIsOpen(false);
  };
  const shareNative = async () => {
    try {
      await navigator.share({ title: saleShareText(post), text: saleShareText(post), url: pageUrl() });
    } catch {
      // বন্ধ করলে কিছু না
    }
    setIsOpen(false);
  };

  const options = [
    { key: "whatsapp", label: "WhatsApp", icon: MessageCircle, onClick: () => openShare(`https://wa.me/?text=${encodeURIComponent(`${saleShareText(post)}\n${pageUrl()}`)}`) },
    { key: "facebook", label: "Facebook", icon: Share2, onClick: () => openShare(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pageUrl())}`) },
    { key: "copy", label: "Link copy", icon: Copy, onClick: copyLink },
    { key: "qr", label: "QR কোড", icon: QrCode, onClick: () => { setIsOpen(false); setIsQrOpen(true); } },
  ];

  return (
    <div ref={boxRef} className="relative">
      <Button variant="outline" size="sm" data-sale-share onClick={() => setIsOpen((prev) => !prev)} aria-expanded={isOpen}>
        <Share2 className="h-4 w-4" aria-hidden="true" />
        শেয়ার
      </Button>
      {isOpen && (
        <div role="menu" className="absolute top-full right-0 z-20 mt-1 w-48 rounded-xl border border-border bg-surface p-1 shadow-card">
          {typeof navigator !== "undefined" && navigator.share && (
            <button type="button" role="menuitem" onClick={shareNative} className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-left text-sm hover:bg-background">
              <Share2 className="h-4 w-4 text-muted" aria-hidden="true" />
              ফোনের Share
            </button>
          )}
          {options.map(({ key, label, icon: Icon, onClick }) => (
            <button key={key} type="button" role="menuitem" data-sale-share-option={key} onClick={onClick} className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-left text-sm hover:bg-background">
              <Icon className="h-4 w-4 text-muted" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      )}
      {isQrOpen && (
        <Modal title="QR কোড" onClose={() => setIsQrOpen(false)}>
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="rounded-2xl border border-border bg-surface p-4">
              <QRCodeSVG data-sale-qr value={pageUrl()} size={200} />
            </div>
            <p className="text-sm text-muted">ফোনের ক্যামেরা দিয়ে scan করলে এই পোস্ট খুলবে। ছাপিয়ে জমি বা বাড়ির সামনে লাগাতে পারেন।</p>
            <Button variant="outline" onClick={() => window.print()}>
              Print
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
};

export const SaleReportButton = ({ code }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!reason) return toast.error("কারণ বাছুন");
    setIsSending(true);
    try {
      const result = await reportSale(code, { reason, note });
      toast.success(result.alreadyReported ? "আগেই রিপোর্ট করেছেন, ধন্যবাদ" : "রিপোর্ট পেয়েছি, ধন্যবাদ। আমরা দেখব।");
      setIsOpen(false);
    } catch {
      toast.error("পাঠানো যায়নি। আবার চেষ্টা করুন।");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <>
      <button type="button" data-sale-report onClick={() => setIsOpen(true)} className="inline-flex min-h-11 items-center gap-1.5 text-sm text-muted hover:text-danger">
        <Flag className="h-4 w-4" aria-hidden="true" />
        ভুল বা প্রতারণা? রিপোর্ট করুন
      </button>
      {isOpen && (
        <Modal title="রিপোর্ট করুন" onClose={() => setIsOpen(false)}>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1 text-sm font-medium">কী সমস্যা?</legend>
              {SALE_REPORT_REASONS.map(({ value, label }) => (
                <label key={value} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-border px-3 text-sm has-checked:border-primary has-checked:bg-primary-soft">
                  <input type="radio" name="reason" value={value} checked={reason === value} onChange={() => setReason(value)} className="h-4 w-4 accent-primary" />
                  {label}
                </label>
              ))}
            </fieldset>
            <Textarea id="saleReportNote" label="আরও কিছু (ঐচ্ছিক)" maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} />
            <div className="flex flex-col-reverse gap-2 border-t border-border pt-3 sm:flex-row sm:justify-end">
              <Button variant="outline" onClick={() => setIsOpen(false)}>
                বাদ দিন
              </Button>
              <Button type="submit" variant="danger" isLoading={isSending}>
                রিপোর্ট পাঠান
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
};
