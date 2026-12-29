"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Hand, Info, MapPin } from "lucide-react";
import { toast } from "sonner";
import { DaysLeft, NeedIcon, SlotsBar, needNameEn } from "@/components/engineer/LeadParts";
import ResponseTemplates from "@/components/engineer/ResponseTemplates";
import PageNav from "@/components/provider/PageNav";
import SearchBox from "@/components/provider/SearchBox";
import Button from "@/components/ui/Button";
import Drawer, { useDrawerClose } from "@/components/ui/Drawer";
import Textarea from "@/components/ui/Textarea";
import { MAX_PICKED_PROJECTS } from "@/lib/buildOptions";
import { cn } from "@/lib/cn";
import { projectKindEn } from "@/lib/engineerOptions";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { useRespondToBuildPostMutation } from "@/redux/features/build/buildApi";
import { useGetMyProjectsQuery } from "@/redux/features/engineer/engineerApi";

const NOTE_MAX = 300;

// "I'm interested" — ছোট লেখা আর নিজের ১–৩টা মিলে যাওয়া প্রকল্প; দাম নয়
// current — আগের সাড়া (বদলানো); onDone — পাঠানোর পরে (drawer বন্ধ); isInDrawer — বোতাম নিচে আটকানো
// lead — জমানো লেখার {area}/{need} আর একই ধরনের প্রকল্প আগে থেকে বাছার জন্য
const RespondForm = ({ code, lead = null, current, onDone, isInDrawer = false }) => {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const { data } = useGetMyProjectsQuery({ state: "shown", page, ...(q ? { q } : {}) });
  const list = data?.data;
  const projects = list?.projects ?? [];
  const [note, setNote] = useState(current?.note ?? "");
  // কোন template থেকে লেখা এলো — "Used 12 times" এর হিসাব
  const [templateId, setTemplateId] = useState(null);
  // নতুন সাড়ায় একই ধরনের প্রকল্প (সর্বোচ্চ ৩টা) আগে থেকে বাছা — নিজে কিছু বদলালে সেটাই থাকে
  const { data: similarData } = useGetMyProjectsQuery({ state: "shown", kind: lead?.need }, { skip: Boolean(current) || !lead?.need });
  const autoPicked = (similarData?.data?.projects ?? []).slice(0, MAX_PICKED_PROJECTS).map(({ _id }) => String(_id));
  const [chosen, setChosen] = useState(() => (current ? current.projects.map(String) : null));
  const picked = chosen ?? autoPicked;
  const isAuto = chosen === null && autoPicked.length > 0;
  const [respond, { isLoading }] = useRespondToBuildPostMutation();

  const search = (text) => {
    setQ(text);
    setPage(1);
  };
  const toggle = (id) => setChosen(picked.includes(id) ? picked.filter((one) => one !== id) : picked.length < MAX_PICKED_PROJECTS ? [...picked, id] : picked);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      await respond({ code, note, projects: picked, ...(templateId ? { template: templateId } : {}) }).unwrap();
      toast.success(current ? "Response updated" : "Response sent — you will be notified if the client picks you");
      onDone?.();
    } catch (err) {
      toast.error(getErrorMessage(err, "Something went wrong."));
    }
  };

  return (
    <form data-build-respond onSubmit={handleSubmit} className="flex flex-col gap-4">
      {lead && <ResponseTemplates
          lead={lead}
          note={note}
          onUse={(text, id, projectIds) => {
            setNote(text);
            setTemplateId(id);
            if (projectIds?.length) setChosen(projectIds);
          }}
        />}
      <div className="flex flex-col gap-1">
        <Textarea id="buildNote" label="A short note to the client (optional)" rows={4} maxLength={NOTE_MAX} placeholder="e.g. We have built 12 similar homes and do the whole job with our own team" value={note} onChange={(e) => setNote(e.target.value)} />
        <span className={cn("self-end text-xs tabular-nums", note.length > NOTE_MAX - 30 ? "text-warning-foreground" : "text-muted")}>
          {note.length}/{NOTE_MAX}
        </span>
      </div>

      <div className="flex flex-col gap-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-sm font-semibold">Show matching projects</p>
          <span className="text-xs font-semibold text-primary tabular-nums">
            {picked.length}/{MAX_PICKED_PROJECTS} picked
          </span>
        </div>
        <p className="-mt-1.5 text-xs text-muted">{isAuto ? `We picked your ${needNameEn(lead.need).toLowerCase()} projects — change them if you like.` : "Clients choose by the work they see — pick 1–3 that look most like this project."}</p>
        {list?.shownCount > 12 && <SearchBox data-pick-search label="Search" placeholder="Project name, area or district" onSearch={search} />}
        {list?.shownCount > 0 && projects.length === 0 ? (
          <p className="rounded-lg bg-surface px-3 py-2 text-sm text-muted">No projects match this search.</p>
        ) : projects.length === 0 ? (
          <p className="rounded-lg bg-surface px-3 py-2 text-sm text-muted">
            You have not added any projects yet —{" "}
            <Link href={`/engineer/projects?add=1&from=${code}`} className="font-semibold text-primary hover:underline">
              add a project
            </Link>
            . Clients trust you more when they can see your work.
          </p>
        ) : (
          <div data-pick-projects className="grid gap-2 @lg:grid-cols-2">
            {projects.map((project) => {
              const isOn = picked.includes(project._id);
              const isBlocked = !isOn && picked.length >= MAX_PICKED_PROJECTS;
              return (
                <button key={project._id} type="button" aria-pressed={isOn} disabled={isBlocked} data-pick-project={project.title} onClick={() => toggle(project._id)} className={cn("flex items-center gap-3 rounded-lg border bg-surface p-2 text-left shadow-input transition-colors disabled:opacity-50", isOn ? "border-primary ring-2 ring-primary/20" : "border-input hover:border-primary/50")}>
                  {project.photos[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={project.photos[0].url.replace("/upload/", "/upload/c_fill,w_160,h_120,g_auto,q_auto,f_auto/")} alt="" className="h-12 w-16 shrink-0 rounded-md object-cover" />
                  ) : (
                    <span className="h-12 w-16 shrink-0 rounded-md bg-primary-soft" />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{project.title}</span>
                    <span className="block text-xs text-muted">
                      {projectKindEn(project.kind)} · {project.year}
                    </span>
                  </span>
                  <span className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded-full border", isOn ? "border-primary bg-primary text-primary-foreground" : "border-input")} aria-hidden="true">
                    {isOn && <Check className="h-3.5 w-3.5" />}
                  </span>
                </button>
              );
            })}
          </div>
        )}
        <PageNav page={page} pages={list?.pages} onChange={setPage} lang="en" />
      </div>

      <p className="flex items-start gap-2 rounded-lg bg-info-soft/70 px-3 py-2.5 text-xs text-info-foreground">
        <Info className="mt-px h-4 w-4 shrink-0" aria-hidden="true" />
        Do not write a phone number or price — once the client picks you, you both get each other&apos;s number and agree the price together.
      </p>

      <div className={cn(isInDrawer && "sticky bottom-0 z-10 -mx-4 -mb-5 border-t border-border bg-canvas/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6")}>
        <Button type="submit" size="lg" isLoading={isLoading} className="w-full">
          <Hand className="h-4 w-4" aria-hidden="true" />
          {current ? "Update response" : "Send response"}
        </Button>
      </div>
    </form>
  );
};

// drawer এর ভেতর — উপরে lead এর ছোট সারাংশ, নিচে ফর্ম; পাঠালে সরে গিয়ে বন্ধ
const RespondBody = ({ lead, current, now }) => {
  const close = useDrawerClose();
  return (
    <div className="@container flex flex-col gap-4">
      <div data-respond-summary className="flex gap-3 rounded-xl border border-border bg-surface p-3 shadow-card">
        <NeedIcon need={lead.need} />
        <div className="min-w-0 flex-1">
          <p className="font-bold">{needNameEn(lead.need)}</p>
          <p className="flex items-center gap-1 text-sm text-muted">
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">
              {lead.areaName}, {lead.district}
            </span>
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
            <DaysLeft closesAt={lead.closesAt} now={now} />
            <SlotsBar count={lead.responseCount} />
          </div>
        </div>
      </div>
      <RespondForm code={lead.code} lead={lead} current={current} onDone={close} isInDrawer />
    </div>
  );
};

// সাড়া দেওয়া বা বদলানো — পাশ থেকে drawer
export const RespondDrawer = ({ lead, current = null, now, onClose }) => (
  <Drawer title={current ? "Edit your response" : "Respond to lead"} subtitle={`${needNameEn(lead.need)} · ${lead.areaName}, ${lead.district}`} onClose={onClose}>
    <RespondBody lead={lead} current={current} now={now} />
  </Drawer>
);

export default RespondForm;
