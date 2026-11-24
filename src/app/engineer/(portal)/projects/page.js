"use client";

import { useState } from "react";
import Link from "next/link";
import { Copy, ExternalLink, FolderKanban, MessageCircle, MessageSquareQuote, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import EmptyState from "@/components/ui/EmptyState";
import Input from "@/components/ui/Input";
import LinkButton from "@/components/ui/LinkButton";
import Modal from "@/components/ui/Modal";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { MAX_FEATURED, PLAN_NAMES, projectPath } from "@/lib/engineerOptions";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { whatsappLink } from "@/lib/mistriOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useDeleteProjectMutation, useGetMyEngineerProfileQuery, useGetMyProjectsQuery, useRequestProjectFeedbackMutation, useSetEngineerFeaturedMutation } from "@/redux/features/engineer/engineerApi";

const PHONE = /^01[3-9]\d{8}$/;

// গ্রাহকের মতামত চাওয়া — নাম আর নম্বর দিলে WhatsApp এ link; গ্রাহক নিজে লেখেন
const FeedbackModal = ({ project, providerName, onClose }) => {
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [sent, setSent] = useState(null);
  const [requestFeedback, { isLoading }] = useRequestProjectFeedbackMutation();

  const handleCreate = async (event) => {
    event.preventDefault();
    if (!clientName.trim()) return toast.error("গ্রাহকের নাম লিখুন");
    if (!PHONE.test(clientPhone.replace(/[\s-]/g, ""))) return toast.error("সঠিক মোবাইল নম্বর লিখুন");
    try {
      const { data } = await requestFeedback({ id: project._id, clientName, clientPhone: clientPhone.replace(/[\s-]/g, "") }).unwrap();
      setSent({ ...data, link: `${window.location.origin}${data.path}` });
    } catch (err) {
      toast.error(getErrorMessage(err, "link বানানো যায়নি।"));
    }
  };

  const message = sent ? `আসসালামু আলাইকুম ${sent.clientName}, ${providerName} আপনার "${sent.projectTitle}" কাজটা Grihox এ দেখাচ্ছে। কাজ কেমন হয়েছে, এক মিনিটে জানাবেন? আপনার মতামত "যাচাই করা গ্রাহক" হিসেবে দেখাবে:\n${sent.link}` : "";

  return (
    <Modal title="গ্রাহকের মতামত চান" onClose={onClose}>
      {!sent ? (
        <form data-feedback-form onSubmit={handleCreate} noValidate className="flex flex-col gap-3">
          <p className="text-sm text-muted">গ্রাহককে WhatsApp এ একটা link যাবে — তিনি নিজে তারা আর কথা লিখবেন। প্রকল্পের পাতায় &quot;✓ যাচাই করা গ্রাহক&quot; দেখাবে। গ্রাহকের নম্বর কোথাও দেখাবে না।</p>
          <Input id="clientName" label="গ্রাহকের নাম" value={clientName} onChange={(e) => setClientName(e.target.value)} />
          <Input id="clientPhone" type="tel" inputMode="tel" label="গ্রাহকের মোবাইল" placeholder="01XXXXXXXXX" value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} />
          <Button type="submit" isLoading={isLoading}>
            link বানান
          </Button>
        </form>
      ) : (
        <div className="flex flex-col gap-3">
          <p data-feedback-url className="rounded-xl bg-background px-3 py-2 text-sm break-all">
            {sent.link}
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <a href={whatsappLink(sent.clientPhone, message)} target="_blank" rel="noreferrer" data-feedback-whatsapp className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover md:min-h-10">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp এ পাঠান
            </a>
            <Button
              variant="outline"
              className="flex-1"
              onClick={() =>
                navigator.clipboard
                  .writeText(message)
                  .then(() => toast.success("copy হয়েছে"))
                  .catch(() => toast.error("copy করা যায়নি"))
              }
            >
              <Copy className="h-4 w-4" aria-hidden="true" />
              Copy
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
};

// প্রকল্পের তালিকা — যোগ, বদল, মোছা, সেরা কাজ, গ্রাহকের মতামত; package এর সীমা
const EngineerProjectsPage = () => {
  const { data, isLoading } = useGetMyProjectsQuery(undefined, { refetchOnMountOrArgChange: 30 });
  const { data: mine } = useGetMyEngineerProfileQuery();
  const [setFeatured] = useSetEngineerFeaturedMutation();
  const [deleteProject, { isLoading: isDeleting }] = useDeleteProjectMutation();
  const [asking, setAsking] = useState(null);
  const [removing, setRemoving] = useState(null);
  const profile = mine?.data;
  const list = data?.data;
  const projects = list?.projects ?? [];
  const featured = (list?.featured ?? []).map(String);
  const shown = projects.filter(({ isOverLimit }) => !isOverLimit).length;
  const isFull = list?.limit !== null && list?.limit !== undefined && shown >= list.limit;

  const toggleFeatured = async (id) => {
    const next = featured.includes(id) ? featured.filter((one) => one !== id) : [...featured, id];
    if (next.length > MAX_FEATURED) return toast.error(`সর্বোচ্চ ${toBanglaNumber(MAX_FEATURED)}টা সেরা কাজ`);
    try {
      await setFeatured(next).unwrap();
      toast.success(featured.includes(id) ? "সেরা কাজ থেকে সরানো হয়েছে" : "সেরা কাজে রাখা হয়েছে — প্রোফাইলের উপরে দেখাবে");
    } catch (err) {
      toast.error(getErrorMessage(err, "হয়নি।"));
    }
  };

  const handleDelete = async () => {
    try {
      await deleteProject(removing._id).unwrap();
      toast.success("প্রকল্প মুছে গেছে");
      setRemoving(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "মোছা যায়নি।"));
    }
  };

  return (
    <>
      <PageHeader
        title="প্রকল্প"
        description="প্রতিটা শেষ করা কাজ একটা গল্প — ছবি, ভিডিও, চ্যালেঞ্জ, সমাধান আর গ্রাহকের মতামত। মানুষ কাজ দেখেই বাছেন।"
        action={
          <LinkButton href="/engineer/projects/new" className={cn(isFull && "pointer-events-none opacity-50")} aria-disabled={isFull} data-project-add>
            <Plus className="h-4 w-4" aria-hidden="true" />
            নতুন প্রকল্প
          </LinkButton>
        }
      />
      {list && (
        <p data-plan-line className="rounded-xl bg-primary-soft px-4 py-3 text-sm text-primary">
          {list.limit === null ? `আপনার package: ${PLAN_NAMES[list.plan]} — যত খুশি প্রকল্প।` : `আপনার package: ${PLAN_NAMES[list.plan]} — ${toBanglaNumber(shown)}/${toBanglaNumber(list.limit)}টা প্রকল্প।`}
          {list.plan === "plus" && " চালুর উপহার হিসেবে বিনামূল্যে।"}
          {isFull && " আরও দিতে package বাড়াতে হবে (শিগগির)।"}
        </p>
      )}
      {isLoading ? (
        <Skeleton className="h-48 w-full" />
      ) : projects.length === 0 ? (
        <EmptyState icon={FolderKanban} title="এখনো কোনো প্রকল্প নেই" description="প্রথম শেষ করা কাজটা যোগ করুন — অন্তত একটা ছবি আর কয়েক লাইন।" action={<LinkButton href="/engineer/projects/new">প্রকল্প যোগ করুন</LinkButton>} />
      ) : (
        <div data-my-projects className="grid gap-3 md:grid-cols-2">
          {projects.map((project) => {
            const isFeatured = featured.includes(project._id);
            return (
              <Card key={project._id} data-my-project={project.title} className={cn("flex flex-col gap-3 p-0! overflow-hidden", project.isOverLimit && "opacity-60")}>
                <div className="relative aspect-video bg-primary-soft">
                  {project.photos[0] && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={project.photos[0].url.replace("/upload/", "/upload/c_fill,w_640,h_360,g_auto,q_auto,f_auto/")} alt="" className="h-full w-full object-cover" />
                  )}
                  {isFeatured && <span className="absolute top-2 left-2 rounded-full bg-warning px-2.5 py-0.5 text-xs font-bold text-warning-foreground">সেরা কাজ</span>}
                  {project.isOverLimit && <span className="absolute top-2 right-2 rounded-full bg-foreground/80 px-2.5 py-0.5 text-xs font-semibold text-background">package এর বাইরে — লুকানো</span>}
                </div>
                <div className="flex flex-col gap-2 px-4 pb-4">
                  <p className="font-bold wrap-break-word">{project.title}</p>
                  <p className="text-xs text-muted">
                    {project.kindName} · {project.areaName}, {project.district} · {toBanglaNumber(project.year)} · {toBanglaNumber(project.photos.length)}টা ছবি{project.video?.provider ? " · ভিডিও" : ""}
                  </p>
                  {project.feedback?.at ? (
                    <p className="flex items-center gap-1 text-xs font-semibold text-success">
                      <Star className="h-3.5 w-3.5 fill-warning text-warning" aria-hidden="true" />
                      {toBanglaNumber(project.feedback.stars)} — {project.feedback.name} মতামত দিয়েছেন
                    </p>
                  ) : project.feedbackRequest?.status === "pending" ? (
                    <p className="text-xs text-muted">{project.feedbackRequest.clientName}-এর মতামতের অপেক্ষা</p>
                  ) : null}
                  <div className="flex flex-wrap gap-2">
                    <LinkButton href={`/engineer/projects/${project._id}`} size="sm" variant="outline">
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                      বদলান
                    </LinkButton>
                    {!project.isOverLimit && (
                      <Button size="sm" variant="outline" onClick={() => toggleFeatured(project._id)} aria-pressed={isFeatured} data-project-feature={project.title}>
                        <Star className={cn("h-4 w-4", isFeatured && "fill-warning text-warning")} aria-hidden="true" />
                        সেরা কাজ
                      </Button>
                    )}
                    {!project.feedback?.at && (
                      <Button size="sm" variant="outline" onClick={() => setAsking(project)} data-project-ask={project.title}>
                        <MessageSquareQuote className="h-4 w-4" aria-hidden="true" />
                        মতামত চান
                      </Button>
                    )}
                    {profile && !project.isOverLimit && (
                      <LinkButton href={projectPath(profile, project)} size="sm" variant="ghost" target="_blank">
                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        দেখুন
                      </LinkButton>
                    )}
                    <Button size="sm" variant="ghost" className="text-danger!" onClick={() => setRemoving(project)} aria-label="মুছুন">
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
      {asking && <FeedbackModal project={asking} providerName={profile?.name ?? ""} onClose={() => setAsking(null)} />}
      {removing && <ConfirmDialog title="প্রকল্প মুছবেন?" message={`"${removing.title}" আর এর ছবি পুরোপুরি মুছে যাবে।`} confirmLabel="মুছুন" isLoading={isDeleting} onConfirm={handleDelete} onClose={() => setRemoving(null)} />}
    </>
  );
};

export default EngineerProjectsPage;
