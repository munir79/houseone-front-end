"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ExternalLink, FolderKanban, ImagePlus, LayoutGrid, List, MessageCircle, MessageSquareQuote, PartyPopper, Plus, Search, Star } from "lucide-react";
import { toast } from "sonner";
import { FeaturedStrip, PlanChip, ProjectRow, ProjectTile, coverOf, projectActions } from "@/components/engineer/PortfolioParts";
import FeedbackModal from "@/components/engineer/FeedbackModal";
import ProjectForm from "@/components/engineer/ProjectForm";
import PageNav from "@/components/provider/PageNav";
import SearchBox from "@/components/provider/SearchBox";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Drawer, { useDrawerClose } from "@/components/ui/Drawer";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import EmptyState from "@/components/ui/EmptyState";
import Modal from "@/components/ui/Modal";
import Select from "@/components/ui/Select";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { MAX_FEATURED, PROJECT_KINDS_EN, projectKindEn, projectPath } from "@/lib/engineerOptions";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { useDeleteProjectMutation, useGetMyEngineerProfileQuery, useGetMyProjectQuery, useGetMyProjectsQuery, useSetEngineerFeaturedMutation } from "@/redux/features/engineer/engineerApi";

// grid না list — এই browser এ মনে থাকে
const VIEW_KEY = "houseone_portfolio_view";
const savedView = () => {
  try {
    return typeof window !== "undefined" && window.localStorage.getItem(VIEW_KEY) === "list" ? "list" : "grid";
  } catch {
    // private window — grid থাকে
    return "grid";
  }
};

const STATES = [
  { value: "", label: "All statuses" },
  { value: "featured", label: "Featured" },
  { value: "reviewed", label: "Has feedback" },
  { value: "asked", label: "Feedback pending" },
  { value: "not_asked", label: "Feedback not asked" },
  { value: "hidden", label: "Over plan limit" },
];
const SORTS = [
  { value: "new", label: "Newest first" },
  { value: "old", label: "Oldest first" },
  { value: "year", label: "By project year" },
  { value: "views", label: "Most viewed (30 days)" },
];

// Featured এর খালি জায়গা — দেখানো প্রকল্প থেকে একটা বাছা
const FeaturePicker = ({ featured, onPick, onClose }) => {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const { data, isFetching } = useGetMyProjectsQuery({ state: "shown", page, ...(q ? { q } : {}) });
  const rows = (data?.data?.projects ?? []).filter((project) => !featured.includes(project._id));

  return (
    <Modal title="Pick a project to feature" onClose={onClose} size="lg">
      <div className="flex flex-col gap-3 pb-2">
        <SearchBox label="Search" placeholder="Project name, area or district" onSearch={(text) => {
            setQ(text);
            setPage(1);
          }} />
        {rows.length === 0 ? (
          <p className="rounded-lg bg-background px-3 py-6 text-center text-sm text-muted">{isFetching ? "Loading…" : "No other projects to feature."}</p>
        ) : (
          <ul data-feature-picker className={cn("grid gap-2 sm:grid-cols-2", isFetching && "opacity-70")}>
            {rows.map((project) => (
              <li key={project._id}>
                <button type="button" onClick={() => onPick(project._id)} data-feature-choice={project.title} className="flex w-full items-center gap-3 rounded-lg border border-border p-2 text-left transition-colors hover:border-primary hover:bg-primary-soft/40">
                  {project.photos[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={coverOf(project.photos[0].url, "w_160,h_120")} alt="" className="h-12 w-16 shrink-0 rounded-md object-cover" />
                  ) : (
                    <span className="h-12 w-16 shrink-0 rounded-md bg-primary-soft" />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{project.title}</span>
                    <span className="block text-xs text-muted">
                      {projectKindEn(project.kind)} · {project.year}
                    </span>
                  </span>
                  <Star className="h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <PageNav page={page} pages={data?.data?.pages} onChange={setPage} lang="en" />
      </div>
    </Modal>
  );
};

// Publish এর পরে — মতামত চাওয়া, সেরা কাজে রাখা, public পাতা; lead থেকে এলে সেখানে ফেরা
const PublishedView = ({ project, publicUrl, fromLead, canFeature, onAsk, onFeature, onAddAnother }) => {
  const close = useDrawerClose();
  const [isFeatured, setIsFeatured] = useState(false);
  return (
    <div data-project-published className="flex flex-col gap-4">
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-success/25 bg-linear-to-b from-success-soft/80 to-surface px-4 py-6 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-success text-primary-foreground shadow-card">
          <PartyPopper className="h-7 w-7" aria-hidden="true" />
        </span>
        <div>
          <h3 className="text-lg font-bold">Your project is live</h3>
          <p className="mt-0.5 text-sm text-muted wrap-break-word">{project.title} is now on your public profile.</p>
        </div>
      </div>
      {fromLead && (
        <Link href={`/engineer/posts/${fromLead}`} data-back-to-lead className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-base font-semibold text-primary-foreground shadow-input hover:bg-primary-hover">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to the lead — respond now
        </Link>
      )}
      <p className="text-sm font-semibold text-muted">Make it stronger</p>
      <div className="flex flex-col gap-2">
        <button type="button" data-published-ask onClick={() => (close(), onAsk(project))} className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3 text-left shadow-card transition-colors hover:border-primary/40">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-bold">Ask your client for feedback</span>
            <span className="block text-xs text-muted">Send a WhatsApp link — verified feedback raises your score.</span>
          </span>
        </button>
        {canFeature && (
          <button
            type="button"
            data-published-feature
            disabled={isFeatured}
            onClick={async () => {
              if (await onFeature(project._id)) setIsFeatured(true);
            }}
            className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3 text-left shadow-card transition-colors hover:border-primary/40 disabled:border-success/30 disabled:bg-success-soft/40"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
              <Star className={cn("h-5 w-5", isFeatured && "fill-warning text-warning")} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold">{isFeatured ? "Featured ✓" : "Feature on your profile"}</span>
              <span className="block text-xs text-muted">Featured projects show first to clients.</span>
            </span>
          </button>
        )}
        {publicUrl && (
          <a href={publicUrl} target="_blank" rel="noreferrer" data-published-view className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3 shadow-card transition-colors hover:border-primary/40">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
              <ExternalLink className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold">View the public page</span>
              <span className="block text-xs text-muted">See it the way clients do.</span>
            </span>
          </a>
        )}
      </div>
      <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-3">
        <Button variant="secondary" data-published-another onClick={onAddAnother}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add another
        </Button>
        <Button data-published-done onClick={close}>
          Done
        </Button>
      </div>
    </div>
  );
};

// drawer এর ভেতর — পুরো প্রকল্প নতুন করে আনা, সেভ বা বাতিলে সরে গিয়ে বন্ধ
const EditBody = ({ id }) => {
  const close = useDrawerClose();
  const { data, isLoading, error } = useGetMyProjectQuery(id, { refetchOnMountOrArgChange: true });
  const project = data?.data;
  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }
  if (error || !project) return <p className="text-sm text-danger">{getErrorMessage(error, "Project not found.")}</p>;
  return <ProjectForm key={project.updatedAt} project={project} onDone={close} onCancel={close} />;
};

// নতুন প্রকল্প — একই drawer এ; Publish হলে পরের পাতা (মতামত, সেরা কাজ, public পাতা)
const AddBody = ({ publishedProps }) => {
  const close = useDrawerClose();
  const [created, setCreated] = useState(null);
  const [round, setRound] = useState(0);
  if (created) return <PublishedView project={created} {...publishedProps(created)} onAddAnother={() => (setCreated(null), setRound((value) => value + 1))} />;
  return <ProjectForm key={round} onDone={(project) => setCreated(project)} onCancel={close} />;
};

const AddDrawer = ({ onClose, publishedProps }) => (
  <Drawer title="Add project" subtitle="4 short steps — basics, photos, story, review" onClose={onClose}>
    <AddBody publishedProps={publishedProps} />
  </Drawer>
);

// বদলানো — আলাদা পাতা নয়, পাশ থেকে drawer
const EditDrawer = ({ id, title, onClose }) => (
  <Drawer title="Edit project" subtitle={title || "Change any step, then save"} onClose={onClose}>
    <EditBody id={id} />
  </Drawer>
);

// ভালো প্রকল্পে কী থাকে — একটাও না থাকলে দেখানো
const FIRST_TIPS = [
  { icon: ImagePlus, text: "5+ clear photos — outside, inside and details" },
  { icon: FolderKanban, text: "The story — the challenge and how you solved it" },
  { icon: MessageSquareQuote, text: "Verified feedback from your client" },
];

// Portfolio — plan এর bar, Featured সারি, খোঁজা ও filter, grid বা list, প্রতি পাতায় ১২টা; ⋯ এ সেরা কাজ, মতামত চাওয়া, link, মোছা
const EngineerProjectsPage = () => {
  // অন্য পাতা থেকে — ?add=1 (lead থেকে হলে &from=<code>) বা ?edit=<id> এ drawer নিজে খোলে
  const searchParams = useSearchParams();
  const router = useRouter();
  // কোন lead থেকে এসেছেন — drawer বন্ধ করে আবার খুললেও মনে থাকে
  const [fromLead] = useState(() => (/^[a-z0-9]{8}$/.test(searchParams.get("from") ?? "") ? searchParams.get("from") : null));
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("");
  const [state, setState] = useState("");
  const [sort, setSort] = useState("new");
  const [page, setPage] = useState(1);
  const [searchKey, setSearchKey] = useState(0);
  // তালিকা data আসার পরে দেখায় — তাই প্রথমবারেই মনে রাখা ধরন পড়া যায়
  const [view, setView] = useState(savedView);
  const [now] = useState(() => Date.now());
  const query = { page, sort, ...(q ? { q } : {}), ...(kind ? { kind } : {}), ...(state ? { state } : {}) };
  const { data, isLoading, isFetching } = useGetMyProjectsQuery(query, { refetchOnMountOrArgChange: 30 });
  const { data: mine } = useGetMyEngineerProfileQuery();
  const [setFeatured] = useSetEngineerFeaturedMutation();
  const [deleteProject, { isLoading: isDeleting }] = useDeleteProjectMutation();
  const [asking, setAsking] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [isPicking, setIsPicking] = useState(false);
  const [editing, setEditing] = useState(() => (/^[a-f0-9]{24}$/.test(searchParams.get("edit") ?? "") ? { _id: searchParams.get("edit"), title: "" } : null));
  const [isAdding, setIsAdding] = useState(() => searchParams.get("add") === "1");
  // drawer বন্ধ হলে ঠিকানা থেকে ?add / ?edit সরানো — পাতা নতুন করে খুললে আবার না খোলে
  const clearParams = () => searchParams.toString() && router.replace("/engineer/projects", { scroll: false });
  const profile = mine?.data;
  const list = data?.data;
  const projects = list?.projects ?? [];
  const featured = (list?.featured ?? []).map(String);
  const isFull = list?.limit !== null && list?.limit !== undefined && (list?.shownCount ?? 0) >= list.limit;
  const isFiltered = Boolean(q || kind || state);

  const changeView = (next) => {
    setView(next);
    try {
      window.localStorage.setItem(VIEW_KEY, next);
    } catch {
      // মনে রাখা না গেলেও চলে
    }
  };

  const change = (setter) => (value) => {
    setter(value);
    setPage(1);
  };
  const clearFilters = () => {
    setQ("");
    setKind("");
    setState("");
    setPage(1);
    setSearchKey((key) => key + 1);
  };

  const saveFeatured = async (next, message) => {
    if (next.length > MAX_FEATURED) return toast.error(`You can feature up to ${MAX_FEATURED} projects — remove one first`);
    try {
      await setFeatured(next).unwrap();
      toast.success(message);
      return true;
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update."));
      return false;
    }
  };
  const toggleFeatured = (id) => (featured.includes(id) ? saveFeatured(featured.filter((one) => one !== id), "Removed from featured") : saveFeatured([...featured, id], "Featured — shown first on your profile"));

  const publicUrlOf = (project) => (profile && !project.isOverLimit ? `${window.location.origin}${projectPath(profile, project)}` : null);
  const copyLink = (url) =>
    navigator.clipboard
      .writeText(url)
      .then(() => toast.success("Link copied"))
      .catch(() => toast.error("Could not copy"));
  const actionsOf = (project) => {
    const publicUrl = publicUrlOf(project);
    return projectActions({
      project,
      isFeatured: featured.includes(project._id),
      publicUrl,
      onFeature: () => toggleFeatured(project._id),
      onAsk: () => setAsking(project),
      onCopy: () => copyLink(publicUrl),
      onDelete: () => setRemoving(project),
    });
  };

  const handleDelete = async () => {
    try {
      await deleteProject(removing._id).unwrap();
      toast.success("Project deleted");
      setRemoving(null);
      // পাতার শেষটা মুছলে আগের পাতায়
      if (projects.length === 1 && page > 1) setPage(page - 1);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not delete."));
    }
  };

  // পাশের menu জায়গা নেয় — পর্দার মাপ নয়, এই অংশের নিজের চওড়া ধরে সাজানো (@container)
  return (
    <div data-portfolio className="@container flex flex-col gap-4">
      <div className="flex flex-col gap-3 @xl:flex-row @xl:items-end @xl:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold">Portfolio</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted">Each finished project tells a story — photos, video, the challenge, your solution and the client&apos;s feedback. Clients choose by the work they see.</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {list && list.allCount > 0 && <PlanChip list={list} featuredCount={featured.length} />}
          <Button onClick={() => setIsAdding(true)} disabled={isFull} className="flex-1 @xl:flex-none" data-project-add>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add project
          </Button>
        </div>
      </div>

      {isLoading || !list ? (
        <>
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-48 w-full" />
        </>
      ) : list.allCount === 0 ? (
        <Card data-portfolio-empty className="flex flex-col items-center gap-5 px-4 py-10 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <FolderKanban className="h-8 w-8" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-bold">Add your first project</h2>
            <p className="mt-1 max-w-md text-sm text-muted">Clients choose who to call by the work they see. A strong project has:</p>
          </div>
          <ul className="grid w-full max-w-2xl gap-2 text-left @xl:grid-cols-3">
            {FIRST_TIPS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-2 rounded-lg bg-background px-3 py-2.5 text-sm">
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
          <Button onClick={() => setIsAdding(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add project
          </Button>
        </Card>
      ) : (
        <>

          <div data-project-filters className="grid grid-cols-2 gap-2 @3xl:grid-cols-[minmax(0,1fr)_auto_auto_auto_auto]">
            <SearchBox key={searchKey} data-project-search label="Search" placeholder="Project name, area or district" onSearch={change(setQ)} className="col-span-2 @3xl:col-span-1" />
            <Select id="projectKind" aria-label="Project type" compact options={[{ value: "", label: "All project types" }, ...PROJECT_KINDS_EN]} value={kind} onChange={(e) => change(setKind)(e.target.value)} />
            <Select id="projectState" aria-label="Status" compact options={STATES} value={state} onChange={(e) => change(setState)(e.target.value)} />
            <Select id="projectSort" aria-label="Sort" compact options={SORTS} value={sort} onChange={(e) => change(setSort)(e.target.value)} />
            <div role="group" aria-label="View" className="flex rounded-md border border-primary/15 bg-primary-soft/70 p-0.5">
              {[
                { value: "grid", label: "Grid", icon: LayoutGrid },
                { value: "list", label: "List", icon: List },
              ].map(({ value, label, icon: Icon }) => (
                <button key={value} type="button" aria-pressed={view === value} aria-label={`${label} view`} data-view={value} onClick={() => changeView(value)} className={cn("flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded px-3 text-sm font-semibold transition-colors", view === value ? "bg-primary text-primary-foreground shadow-input" : "text-primary/70 hover:text-primary")}>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span className="@3xl:sr-only">{label}</span>
                </button>
              ))}
            </div>
          </div>

          <FeaturedStrip projects={list.featuredProjects ?? []} onPick={() => setIsPicking(true)} onRemove={(id) => saveFeatured(featured.filter((one) => one !== id), "Removed from featured")} />

          {projects.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No projects match"
              description="Try a different search or filter."
              action={
                isFiltered && (
                  <Button variant="outline" onClick={clearFilters} data-project-clear>
                    Clear filters
                  </Button>
                )
              }
            />
          ) : view === "grid" ? (
            <div data-my-projects className={cn("grid gap-4 @xl:grid-cols-2 @4xl:grid-cols-3", isFetching && "opacity-70")}>
              {projects.map((project) => (
                <ProjectTile key={project._id} project={project} isFeatured={featured.includes(project._id)} actions={actionsOf(project)} now={now} onEdit={() => setEditing(project)} />
              ))}
            </div>
          ) : (
            <Card flush data-my-projects-list className={cn(isFetching && "opacity-70")}>
              <ul className="divide-y divide-border">
                {projects.map((project) => (
                  <ProjectRow key={project._id} project={project} isFeatured={featured.includes(project._id)} actions={actionsOf(project)} now={now} onEdit={() => setEditing(project)} />
                ))}
              </ul>
            </Card>
          )}
          <PageNav page={page} pages={list.pages} onChange={setPage} lang="en" />
        </>
      )}

      {isAdding && (
        <AddDrawer
          onClose={() => {
            setIsAdding(false);
            clearParams();
          }}
          publishedProps={(project) => ({
            publicUrl: profile ? `${window.location.origin}${projectPath(profile, project)}` : null,
            fromLead,
            canFeature: featured.length < MAX_FEATURED,
            onAsk: setAsking,
            onFeature: (id) => saveFeatured([...featured, id], "Featured — shown first on your profile"),
          })}
        />
      )}
      {editing && (
        <EditDrawer
          id={editing._id}
          title={editing.title}
          onClose={() => {
            setEditing(null);
            clearParams();
          }}
        />
      )}
      {asking && <FeedbackModal project={asking} providerName={profile?.name ?? ""} onClose={() => setAsking(null)} />}
      {isPicking && (
        <FeaturePicker
          featured={featured}
          onClose={() => setIsPicking(false)}
          onPick={async (id) => {
            setIsPicking(false);
            await saveFeatured([...featured, id], "Featured — shown first on your profile");
          }}
        />
      )}
      {removing && <ConfirmDialog title="Delete project?" message={`"${removing.title}" and its photos will be deleted permanently.`} confirmLabel="Delete" isLoading={isDeleting} onConfirm={handleDelete} onClose={() => setRemoving(null)} />}
    </div>
  );
};

// ?add / ?edit পড়তে Suspense লাগে
const EngineerProjectsRoute = () => (
  <Suspense>
    <EngineerProjectsPage />
  </Suspense>
);

export default EngineerProjectsRoute;
