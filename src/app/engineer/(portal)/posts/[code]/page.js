"use client";

import { use, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Flag, Hand, MessageCircle, Phone } from "lucide-react";
import { toast } from "sonner";
import BuildSummary from "@/components/build/BuildSummary";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Skeleton from "@/components/ui/Skeleton";
import Textarea from "@/components/ui/Textarea";
import { MAX_PICKED_PROJECTS } from "@/lib/buildOptions";
import { cn } from "@/lib/cn";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { whatsappLink } from "@/lib/mistriOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useGetBuildPostForProviderQuery, useReportFakeBuildPostMutation, useRespondToBuildPostMutation, useWithdrawBuildResponseMutation } from "@/redux/features/build/buildApi";
import { useGetMyProjectsQuery } from "@/redux/features/engineer/engineerApi";

// "আমি আগ্রহী" — ছোট লেখা আর নিজের ১–৩টা মিলে যাওয়া প্রকল্প; দাম নয়
const RespondForm = ({ code, current, onDone }) => {
  const { data } = useGetMyProjectsQuery();
  const projects = (data?.data?.projects ?? []).filter(({ isOverLimit }) => !isOverLimit);
  const [note, setNote] = useState(current?.note ?? "");
  const [picked, setPicked] = useState(() => (current?.projects ?? []).map(String));
  const [respond, { isLoading }] = useRespondToBuildPostMutation();

  const toggle = (id) => setPicked((prev) => (prev.includes(id) ? prev.filter((one) => one !== id) : prev.length < MAX_PICKED_PROJECTS ? [...prev, id] : prev));

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      await respond({ code, note, projects: picked }).unwrap();
      toast.success(current ? "বদলানো হয়েছে" : "সাড়া দেওয়া হয়েছে — গ্রাহক বাছলে নোটিশ পাবেন");
      onDone?.();
    } catch (err) {
      toast.error(getErrorMessage(err, "হয়নি।"));
    }
  };

  return (
    <form data-build-respond onSubmit={handleSubmit} className="flex flex-col gap-3">
      <Textarea id="buildNote" label="গ্রাহককে ছোট করে বলুন (ঐচ্ছিক)" rows={3} maxLength={300} placeholder="যেমন: এমন ১২টা বাসা বানিয়েছি, পুরো কাজ নিজের টিমে করি" value={note} onChange={(e) => setNote(e.target.value)} />
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">
          মিলে যাওয়া প্রকল্প দেখান ({toBanglaNumber(picked.length)}/{toBanglaNumber(MAX_PICKED_PROJECTS)})
        </p>
        {projects.length === 0 ? (
          <p className="rounded-xl bg-background px-3 py-2 text-sm text-muted">
            এখনো প্রকল্প যোগ করেননি —{" "}
            <Link href="/engineer/projects/new" className="font-semibold text-primary hover:underline">
              প্রকল্প যোগ করুন
            </Link>
            । কাজ দেখালে গ্রাহক বেশি ভরসা পান।
          </p>
        ) : (
          <div data-pick-projects className="grid gap-2 sm:grid-cols-2">
            {projects.map((project) => {
              const isOn = picked.includes(project._id);
              return (
                <button key={project._id} type="button" aria-pressed={isOn} data-pick-project={project.title} onClick={() => toggle(project._id)} className={cn("flex items-center gap-3 rounded-xl border p-2 text-left", isOn ? "border-primary bg-primary-soft ring-1 ring-primary" : "border-border bg-surface hover:border-primary")}>
                  {project.photos[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={project.photos[0].url.replace("/upload/", "/upload/c_fill,w_160,h_120,g_auto,q_auto,f_auto/")} alt="" className="h-12 w-16 shrink-0 rounded-lg object-cover" />
                  ) : (
                    <span className="h-12 w-16 shrink-0 rounded-lg bg-primary-soft" />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold wrap-break-word">{project.title}</span>
                    <span className="block text-xs text-muted">
                      {project.kindName} · {toBanglaNumber(project.year)}
                    </span>
                  </span>
                  {isOn && <Check className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        )}
      </div>
      <p className="text-xs text-muted">ফোন নম্বর বা দাম লিখবেন না — গ্রাহক বাছলে দুজনেই নম্বর পাবেন, দাম আলোচনায় ঠিক করবেন।</p>
      <Button type="submit" size="lg" isLoading={isLoading} className="w-full sm:w-fit">
        <Hand className="h-4 w-4" aria-hidden="true" />
        {current ? "বদলান" : "আমি আগ্রহী"}
      </Button>
    </form>
  );
};

// একটা প্রকল্প পোস্ট — বিস্তারিত, "আমি আগ্রহী", তুলে নেওয়া; গ্রাহক বাছলে নাম, নম্বর, ঠিকানা আর "ভুয়া" জানানো
const EngineerPostPage = ({ params }) => {
  const { code } = use(params);
  const { data, isLoading, error } = useGetBuildPostForProviderQuery(code, { pollingInterval: 300000 });
  const [withdraw, { isLoading: isWithdrawing }] = useWithdrawBuildResponseMutation();
  const [reportFake, { isLoading: isReporting }] = useReportFakeBuildPostMutation();
  const [isEditing, setIsEditing] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const post = data?.data;

  if (isLoading) return <Skeleton className="h-64 w-full" />;
  if (error || !post) return <p className="text-sm text-danger">{getErrorMessage(error, "প্রকল্প পাওয়া যায়নি।")}</p>;

  const mine = post.myResponse;
  const isOpen = post.status === "open";
  const canRespond = isOpen && !post.isFull && (!mine || mine.status === "withdrawn");
  const isWaiting = mine?.status === "active" && !mine.contactedAt;

  const handleConfirm = async () => {
    try {
      if (confirm === "withdraw") await withdraw(code).unwrap();
      else await reportFake(code).unwrap();
      toast.success(confirm === "withdraw" ? "সাড়া তুলে নেওয়া হয়েছে" : "জানানো হয়েছে — ধন্যবাদ");
      setConfirm(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "হয়নি।"));
    }
  };

  return (
    <>
      <Link href="/engineer/posts" className="flex w-fit items-center gap-1 text-sm font-semibold text-primary hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        নতুন কাজ
      </Link>

      <Card data-build-view className="flex flex-col gap-3">
        <BuildSummary post={post} />
        {post.photos.length > 0 && (
          <div className="flex gap-2 overflow-x-auto">
            {post.photos.map((photo) => (
              <a key={photo.publicId} href={photo.url} target="_blank" rel="noreferrer" className="shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.url} alt="" className="h-24 w-24 rounded-xl object-cover" />
              </a>
            ))}
          </div>
        )}
      </Card>

      {post.contactPhone && (
        <Card data-build-customer className="flex flex-col gap-3 border-2 border-success">
          <div>
            <h2 className="text-base font-bold">{mine?.status === "hired" ? "আপনি প্রকল্পটা পেয়েছেন" : "গ্রাহক আপনাকে বেছেছেন — ফোন করুন"}</h2>
            <p className="text-sm wrap-break-word">
              {post.contactName} · {post.contactPhone}
            </p>
            {post.address && <p className="text-sm wrap-break-word text-muted">ঠিকানা: {post.address}</p>}
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <a href={`tel:${post.contactPhone}`} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">
              <Phone className="h-4 w-4" aria-hidden="true" />
              ফোন করুন
            </a>
            <a href={whatsappLink(post.contactPhone, `আসসালামু আলাইকুম, Grihox এ আপনার প্রকল্প দেখেছি — ${post.needName}, ${post.areaName}`)} target="_blank" rel="noreferrer" className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 text-sm font-semibold hover:bg-background">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp
            </a>
          </div>
          {!mine.fakeReportedAt ? (
            <Button size="sm" variant="ghost" className="w-fit text-danger!" onClick={() => setConfirm("fake")} data-build-fake>
              <Flag className="h-4 w-4" aria-hidden="true" />
              ভুয়া পোস্ট মনে হচ্ছে
            </Button>
          ) : (
            <p className="text-xs text-muted">আপনি ভুয়া পোস্ট জানিয়েছেন।</p>
          )}
        </Card>
      )}

      {isWaiting && !isEditing && (
        <Card data-build-mine className="flex flex-col gap-2">
          <p className="text-sm font-semibold">আপনি সাড়া দিয়েছেন — গ্রাহক বাছলে নোটিশ পাবেন</p>
          {mine.note && <p className="text-sm text-muted">&ldquo;{mine.note}&rdquo;</p>}
          <p className="text-xs text-muted">{toBanglaNumber(mine.projects.length)}টা প্রকল্প দেখিয়েছেন</p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => setIsEditing(true)}>
              বদলান
            </Button>
            <Button size="sm" variant="ghost" className="text-danger!" onClick={() => setConfirm("withdraw")} data-build-withdraw>
              সাড়া তুলে নিন
            </Button>
          </div>
        </Card>
      )}

      {(canRespond || (isWaiting && isEditing)) && (
        <Card className="flex flex-col gap-3">
          <h2 className="text-base font-bold">{isEditing ? "সাড়া বদলান" : "এই প্রকল্পে আগ্রহী?"}</h2>
          <RespondForm code={code} current={isEditing ? mine : null} onDone={() => setIsEditing(false)} />
        </Card>
      )}

      {!isOpen && !mine && <p className="rounded-xl bg-background px-4 py-3 text-sm text-muted">এই প্রকল্প আর খোলা নেই।</p>}
      {isOpen && post.isFull && !mine && <p className="rounded-xl bg-background px-4 py-3 text-sm text-muted">এই প্রকল্পে যথেষ্ট সাড়া এসেছে।</p>}

      {confirm && (
        <ConfirmDialog
          title={confirm === "withdraw" ? "সাড়া তুলে নেবেন?" : "ভুয়া পোস্ট?"}
          message={confirm === "withdraw" ? "গ্রাহক আর আপনাকে তালিকায় দেখবেন না। পোস্ট খোলা থাকলে পরে আবার সাড়া দিতে পারবেন।" : "গ্রাহক মিথ্যা প্রকল্প দিয়েছেন বা অন্য কিছু চেয়েছেন? কয়েকজন জানালে তাঁর নতুন পোস্ট বন্ধ হবে।"}
          confirmLabel={confirm === "withdraw" ? "হ্যাঁ, তুলে নিন" : "হ্যাঁ, জানান"}
          isLoading={isWithdrawing || isReporting}
          onConfirm={handleConfirm}
          onClose={() => setConfirm(null)}
        />
      )}
    </>
  );
};

export default EngineerPostPage;
