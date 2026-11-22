"use client";

import { useState } from "react";
import { EyeOff, Megaphone, MessageCircle, Pencil, Pin, PinOff, Plus, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { NoticeCard, NoticeModal, isNoticeOver } from "@/components/samity/NoticeParts";
import SamityShell from "@/components/samity/SamityShell";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Skeleton from "@/components/ui/Skeleton";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { samityViewLink } from "@/lib/samityOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useGetSamityNoticesQuery, useHideSamityNoticeMutation, useUpdateSamityNoticeMutation } from "@/redux/features/samity/samityApi";

// WhatsApp এর লেখা — নোটিশ আর দেখার link (চালু থাকলে)
const whatsappText = (samity, notice) =>
  [`📢 ${samity.name}`, `${notice.kind === "Urgent" ? "জরুরি নোটিশ: " : "নোটিশ: "}${notice.title}`, notice.body, notice.files.length ? `সংযুক্ত ফাইল: ${toBanglaNumber(notice.files.length)}টি` : "", samity.publicLink?.token ? `বিস্তারিত: ${samityViewLink(samity.publicLink.token)}` : "", `— ${notice.createdByName}${notice.createdByRoles ? `, ${notice.createdByRoles}` : ""}`]
    .filter(Boolean)
    .join("\n\n");

const Section = ({ title, notices, renderActions }) =>
  notices.length > 0 && (
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold text-muted">
        {title} ({toBanglaNumber(notices.length)})
      </h2>
      {notices.map((notice) => (
        <NoticeCard key={notice._id} notice={notice} actions={renderActions(notice)} />
      ))}
    </section>
  );

// নোটিশ — চলতি, পুরনো, সরিয়ে রাখা; লেখা, বদলানো, উপরে রাখা, WhatsApp এ পাঠানো
const Notices = ({ samity, can }) => {
  const { data, isLoading } = useGetSamityNoticesQuery(samity._id);
  const [editing, setEditing] = useState(null);
  const [updateNotice] = useUpdateSamityNoticeMutation();
  const [hideNotice] = useHideSamityNoticeMutation();
  const notices = data?.data ?? [];
  const canWrite = can("notice");

  const run = async (work, success) => {
    try {
      await work().unwrap();
      toast.success(success);
    } catch (err) {
      toast.error(getErrorMessage(err, "বদলানো যায়নি।"));
    }
  };

  const renderActions = (notice) => (
    <div className="flex flex-wrap gap-2 border-t border-border pt-3">
      {!notice.isHidden && (
        <a href={`https://wa.me/?text=${encodeURIComponent(whatsappText(samity, notice))}`} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-sm font-semibold hover:bg-primary-soft">
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          WhatsApp-এ পাঠান
        </a>
      )}
      {canWrite && (
        <>
          <Button size="sm" variant="ghost" onClick={() => setEditing(notice)}>
            <Pencil className="h-4 w-4" aria-hidden="true" />
            বদলান
          </Button>
          {!notice.isHidden && (
            <Button size="sm" variant="ghost" onClick={() => run(() => updateNotice({ id: samity._id, noticeId: notice._id, isPinned: !notice.isPinned }), notice.isPinned ? "উপর থেকে নামানো হয়েছে" : "উপরে রাখা হয়েছে")}>
              {notice.isPinned ? <PinOff className="h-4 w-4" aria-hidden="true" /> : <Pin className="h-4 w-4" aria-hidden="true" />}
              {notice.isPinned ? "উপর থেকে নামান" : "উপরে রাখুন"}
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={() => run(() => hideNotice({ id: samity._id, noticeId: notice._id, hidden: !notice.isHidden }), notice.isHidden ? "আবার দেখাচ্ছে" : "সরিয়ে রাখা হয়েছে")}>
            {notice.isHidden ? <RotateCcw className="h-4 w-4" aria-hidden="true" /> : <EyeOff className="h-4 w-4" aria-hidden="true" />}
            {notice.isHidden ? "আবার দেখান" : "সরিয়ে রাখুন"}
          </Button>
        </>
      )}
    </div>
  );

  const visible = notices.filter(({ isHidden }) => !isHidden);
  const current = visible.filter((notice) => !isNoticeOver(notice));
  const old = visible.filter(isNoticeOver);
  const hidden = notices.filter(({ isHidden }) => isHidden);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted">{samity.publicLink ? "নোটিশ সদস্যদের দেখার link-এও দেখায়।" : "সদস্যদের দেখার link চালু করলে নোটিশ সেখানেও দেখাবে (সেটিং)।"}</p>
        {canWrite && (
          <Button size="sm" onClick={() => setEditing("new")}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            নতুন নোটিশ
          </Button>
        )}
      </div>
      {isLoading ? (
        <Skeleton className="h-48 w-full rounded-2xl" />
      ) : notices.length === 0 ? (
        <Card>
          <EmptyState icon={Megaphone} title="কোনো নোটিশ নেই" description={canWrite ? "সভা, চাঁদা বা নিয়ম — সবাইকে জানাতে নোটিশ দিন।" : "কমিটির যাঁর অনুমতি আছে তিনি নোটিশ দেবেন।"} />
        </Card>
      ) : (
        <div data-samity-notices className="flex flex-col gap-6">
          <Section title="চলতি" notices={current} renderActions={renderActions} />
          <Section title="পুরনো" notices={old} renderActions={renderActions} />
          <Section title="সরিয়ে রাখা — সদস্যরা দেখেন না" notices={hidden} renderActions={renderActions} />
        </div>
      )}
      {editing && <NoticeModal samity={samity} notice={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
    </div>
  );
};

const SamityNoticesPage = () => <SamityShell title="নোটিশ">{(samity, can) => <Notices samity={samity} can={can} />}</SamityShell>;

export default SamityNoticesPage;
