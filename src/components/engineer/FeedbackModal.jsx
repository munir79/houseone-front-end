"use client";

import { useState } from "react";
import { Copy, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { whatsappLink } from "@/lib/mistriOptions";
import { useRequestProjectFeedbackMutation } from "@/redux/features/engineer/engineerApi";

const PHONE = /^01[3-9]\d{8}$/;

// গ্রাহক বাংলায় পড়েন — বার্তা বাংলায়; isReminder হলে ভদ্রভাবে আবার মনে করানো
export const feedbackMessage = ({ clientName, providerName, projectTitle, link, isReminder = false }) =>
  isReminder
    ? `আসসালামু আলাইকুম ${clientName}, আগে পাঠানো link টা আবার দিলাম — "${projectTitle}" কাজটা কেমন হয়েছে, সময় পেলে এক মিনিটে জানাবেন। আপনার মতামত আমাদের খুব কাজে লাগবে। ধন্যবাদ, ${providerName}\n${link}`
    : `আসসালামু আলাইকুম ${clientName}, ${providerName} আপনার "${projectTitle}" কাজটা Grihox এ দেখাচ্ছে। কাজ কেমন হয়েছে, এক মিনিটে জানাবেন? আপনার মতামত "যাচাই করা গ্রাহক" হিসেবে দেখাবে:\n${link}`;

// তৈরি link — WhatsApp এ পাঠানো বা কপি
export const SendLink = ({ link, phone, message }) => (
  <div className="flex flex-col gap-3">
    <p data-feedback-url className="rounded-xl bg-background px-3 py-2 text-sm break-all">
      {link}
    </p>
    <div className="flex flex-col gap-2 sm:flex-row">
      <a href={whatsappLink(phone, message)} target="_blank" rel="noreferrer" data-feedback-whatsapp className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover md:min-h-10">
        <MessageCircle className="h-4 w-4" aria-hidden="true" />
        Send on WhatsApp
      </a>
      <Button
        variant="secondary"
        className="flex-1"
        onClick={() =>
          navigator.clipboard
            .writeText(message)
            .then(() => toast.success("Copied"))
            .catch(() => toast.error("Could not copy"))
        }
      >
        <Copy className="h-4 w-4" aria-hidden="true" />
        Copy message
      </Button>
    </div>
  </div>
);

// গ্রাহকের মতামত চাওয়া — নাম আর নম্বর দিলে WhatsApp এ link; গ্রাহক নিজে লেখেন
// project — { _id, title }; initialName — নম্বর বদলানোর সময় আগের নাম; আগের চালু link বাতিল হয়
const FeedbackModal = ({ project, providerName, initialName = "", title, onClose }) => {
  const [clientName, setClientName] = useState(initialName);
  const [clientPhone, setClientPhone] = useState("");
  const [sent, setSent] = useState(null);
  const [requestFeedback, { isLoading }] = useRequestProjectFeedbackMutation();

  const handleCreate = async (event) => {
    event.preventDefault();
    if (!clientName.trim()) return toast.error("Enter the client's name");
    if (!PHONE.test(clientPhone.replace(/[\s-]/g, ""))) return toast.error("Enter a valid mobile number");
    try {
      const { data } = await requestFeedback({ id: project._id, clientName, clientPhone: clientPhone.replace(/[\s-]/g, "") }).unwrap();
      setSent({ ...data, link: `${window.location.origin}${data.path}` });
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not create the link."));
    }
    return undefined;
  };

  return (
    <Modal title={title ?? (initialName ? "Send to a new number" : "Ask for client feedback")} onClose={onClose}>
      {!sent ? (
        <form data-feedback-form onSubmit={handleCreate} noValidate className="flex flex-col gap-3">
          <p className="text-sm text-muted">
            {project.title && <span className="font-semibold text-foreground">{project.title} — </span>}
            Your client gets a link on WhatsApp and writes the stars and comment themselves. The project page then shows &quot;✓ Verified client&quot;. The client&apos;s number is never shown anywhere.
          </p>
          <Input id="clientName" label="Client name" value={clientName} onChange={(e) => setClientName(e.target.value)} />
          <Input id="clientPhone" type="tel" inputMode="tel" label="Client mobile" placeholder="01XXXXXXXXX" value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} />
          {initialName && <p className="text-xs text-muted">The old link stops working once you create the new one.</p>}
          <Button type="submit" isLoading={isLoading}>
            Create link
          </Button>
        </form>
      ) : (
        <SendLink link={sent.link} phone={sent.clientPhone} message={feedbackMessage({ clientName: sent.clientName, providerName, projectTitle: sent.projectTitle, link: sent.link })} />
      )}
    </Modal>
  );
};

export default FeedbackModal;
