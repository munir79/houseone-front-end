"use client";

import { useState } from "react";
import Link from "next/link";
import { Award, ChevronDown, BriefcaseBusiness, Eye, EyeOff, GraduationCap, Lock, Pencil, Plus, Trash2, UserRound, Users, X } from "lucide-react";
import { toast } from "sonner";
import { ProjectMenu } from "@/components/engineer/PortfolioParts";
import { Panel } from "@/components/provider/FormParts";
import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Drawer, { useDrawerClose } from "@/components/ui/Drawer";
import Input from "@/components/ui/Input";
import MultiImageUpload from "@/components/ui/MultiImageUpload";
import Skeleton from "@/components/ui/Skeleton";
import Textarea from "@/components/ui/Textarea";
import { cn } from "@/lib/cn";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { useAddTeamMemberMutation, useCreateTeamDesignationMutation, useDeleteTeamDesignationMutation, useGetEngineerTeamQuery, useMoveTeamMemberMutation, useRemoveTeamMemberMutation, useUpdateTeamMemberMutation } from "@/redux/features/engineer/engineerApi";

const MAX_SKILLS = 6;

// দক্ষতা — লিখে Enter, chip হিসেবে
const SkillsInput = ({ value, onChange }) => {
  const [draft, setDraft] = useState("");
  const add = () => {
    const skill = draft.trim().slice(0, 30);
    if (skill && !value.includes(skill) && value.length < MAX_SKILLS) onChange([...value, skill]);
    setDraft("");
  };
  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2">
        <Input id="memberSkill" label={`Special skills (up to ${MAX_SKILLS})`} placeholder="e.g. High-rise, Pile foundation" maxLength={30} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add())} className="flex-1" />
        <Button variant="secondary" onClick={add} aria-label="Add skill" className="mt-auto" disabled={value.length >= MAX_SKILLS}>
          <Plus className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
      {value.length > 0 && (
        <div data-member-skills className="flex flex-wrap gap-1.5">
          {value.map((skill) => (
            <span key={skill} className="inline-flex items-center gap-1 rounded-full bg-primary-soft py-1 pr-1 pl-3 text-sm font-medium text-primary">
              {skill}
              <button type="button" aria-label={`Remove ${skill}`} onClick={() => onChange(value.filter((one) => one !== skill))} className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-surface">
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

const sameText = (a, b) => a.trim().replace(/\s+/g, " ").toLowerCase() === b.trim().replace(/\s+/g, " ").toLowerCase();

// পদ — Grihox এর আর নিজের বানানো chip; "+ New designation"; নিজের পদ মোছা (কেউ সেই পদে না থাকলে)
const DesignationPicker = ({ value, designations, onPick }) => {
  const [draft, setDraft] = useState(null);
  const [createDesignation, { isLoading }] = useCreateTeamDesignationMutation();
  const [deleteDesignation] = useDeleteTeamDesignationMutation();
  const duplicate = draft?.trim() ? designations.find(({ name }) => sameText(name, draft)) : null;

  const create = async () => {
    if (!draft?.trim() || duplicate) return;
    try {
      await createDesignation(draft.trim()).unwrap();
      onPick(draft.trim().replace(/\s+/g, " "));
      setDraft(null);
      toast.success("Designation added");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not add."));
    }
  };
  const remove = async (name) => {
    try {
      await deleteDesignation(name).unwrap();
      toast.success("Designation removed");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not remove."));
    }
  };

  return (
    <div data-designations className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-1.5">
        {designations.map(({ name, isCustom, inUse }) => (
          <span key={name} className={cn("inline-flex min-h-8 items-center rounded-full border text-xs font-semibold transition-colors", sameText(value, name) ? "border-primary bg-primary text-primary-foreground" : isCustom ? "border-accent/60 bg-accent/15 text-primary" : "border-border bg-surface text-muted")}>
            <button type="button" data-designation={name} onClick={() => onPick(name)} className={cn("min-h-8 rounded-full pl-2.5 hover:underline", isCustom && !inUse ? "pr-1" : "pr-2.5")}>
              {name}
            </button>
            {isCustom && !inUse && (
              <button type="button" aria-label={`Delete ${name}`} data-designation-delete={name} onClick={() => remove(name)} className="mr-0.5 flex h-6 w-6 items-center justify-center rounded-full hover:bg-surface/40">
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
          </span>
        ))}
        {draft === null && (
          <button type="button" data-designation-new onClick={() => setDraft("")} className="inline-flex min-h-8 items-center gap-1 rounded-full border border-dashed border-primary/50 px-2.5 text-xs font-semibold text-primary hover:border-primary">
            <Plus className="h-3 w-3" aria-hidden="true" />
            New designation
          </button>
        )}
      </div>
      {draft !== null && (
        <div className="flex flex-col gap-1.5 rounded-lg border border-primary/15 bg-surface p-2.5">
          <div className="flex gap-2">
            <Input id="newDesignation" aria-label="New designation" placeholder="e.g. Safety Officer" maxLength={60} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), create())} className="flex-1" />
            <Button size="sm" data-designation-save isLoading={isLoading} disabled={!draft.trim() || Boolean(duplicate)} onClick={create} className="mt-auto">
              Add
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setDraft(null)} className="mt-auto">
              Cancel
            </Button>
          </div>
          {duplicate && <p data-designation-duplicate className="text-xs text-warning-foreground">&quot;{duplicate.name}&quot; is already in the list — tap it above.</p>}
          <p className="text-xs text-muted">Saved for your company, so you can pick it next time.</p>
        </div>
      )}
    </div>
  );
};

// একজন সদস্য — নতুন বা বদলানো; drawer এর ভেতরে, সেভ হলে বন্ধ
const MemberForm = ({ member, designations }) => {
  const close = useDrawerClose();
  const [values, setValues] = useState(() => ({
    name: member?.name ?? "",
    designation: member?.designation ?? "",
    experienceYears: member?.experienceYears ?? "",
    qualification: member?.qualification ?? "",
    skills: member?.skills ?? [],
    bio: member?.bio ?? "",
    isPublic: member?.isPublic ?? true,
  }));
  const [photo, setPhoto] = useState(member?.photo ? [member.photo] : []);
  const [isUploading, setIsUploading] = useState(false);
  const [errors, setErrors] = useState({});
  const [addMember, { isLoading: isAdding }] = useAddTeamMemberMutation();
  const [updateMember, { isLoading: isUpdating }] = useUpdateTeamMemberMutation();
  const set = (patch) => setValues((prev) => ({ ...prev, ...patch }));
  const change = (field) => (e) => {
    set({ [field]: e.target.value });
    setErrors(({ [field]: removed, ...rest }) => rest);
  };

  const save = async (event) => {
    event.preventDefault();
    const next = {};
    if (!values.name.trim()) next.name = "Enter the name";
    if (!values.designation.trim()) next.designation = "Enter the designation";
    setErrors(next);
    if (Object.keys(next).length) return;
    const body = { ...values, experienceYears: values.experienceYears === "" ? null : Number(values.experienceYears), photo: photo[0] ?? null };
    try {
      if (member) await updateMember({ id: member._id, ...body }).unwrap();
      else await addMember(body).unwrap();
      toast.success(member ? "Member saved" : "Member added");
      close();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not save."));
    }
  };

  return (
    <form data-member-form onSubmit={save} noValidate className="flex flex-col gap-4">
      <Panel icon={UserRound} title="Who" hint="Clients see this on your public page.">
        <MultiImageUpload target="engineer" photos={photo} onChange={setPhoto} onBusyChange={setIsUploading} max={1} hasCover={false} lang="en" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input id="memberName" label="Name" placeholder="e.g. Engr. Karim Uddin" maxLength={60} value={values.name} onChange={change("name")} error={errors.name} />
          <Input id="memberDesignation" label="Designation" placeholder="Pick below or type" maxLength={60} value={values.designation} onChange={change("designation")} error={errors.designation} />
        </div>
        <DesignationPicker value={values.designation} designations={designations} onPick={(designation) => (set({ designation }), setErrors(({ designation: removed, ...rest }) => rest))} />
      </Panel>
      <Panel icon={Award} title="Experience and skills (optional)">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input id="memberExperience" type="number" inputMode="numeric" min="0" max="70" label="Years of experience" value={values.experienceYears} onChange={change("experienceYears")} />
          <Input id="memberQualification" label="Qualification" placeholder="e.g. B.Sc Civil, BUET" maxLength={100} value={values.qualification} onChange={change("qualification")} />
        </div>
        <SkillsInput value={values.skills} onChange={(skills) => set({ skills })} />
        <Textarea id="memberBio" label="Short introduction" rows={3} maxLength={300} placeholder="1–2 lines about their work" value={values.bio} onChange={change("bio")} />
      </Panel>
      <div className="rounded-xl bg-surface px-3 shadow-card">
        <Checkbox id="memberPublic" label="Show on my public page" description="Untick to keep them only in your own list" checked={values.isPublic} onChange={(e) => set({ isPublic: e.target.checked })} />
      </div>
      <div data-form-actions className="sticky bottom-0 z-20 -mx-4 -mb-5 flex justify-end gap-2 border-t border-border bg-canvas/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <Button variant="secondary" onClick={close}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isAdding || isUpdating} disabled={isUploading} className="flex-1 sm:flex-none">
          {member ? "Save" : "Add member"}
        </Button>
      </div>
    </form>
  );
};

// সদস্যের card — ছবি, নাম, পদ, অভিজ্ঞতা, যোগ্যতা, দক্ষতা; ক্রম, লুকানো, বদলানো, মোছা
const MemberCard = ({ member, index, count, onEdit, onPosition, onToggle, onDelete }) => (
  <li data-member={member.name} className={cn("flex flex-col overflow-hidden rounded-2xl border bg-surface shadow-card", member.isOverLimit || !member.isPublic ? "border-dashed border-border" : "border-border")}>
    <div className="relative">
      {member.thumb ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={member.thumb} alt="" className={cn("aspect-square w-full object-cover", (member.isOverLimit || !member.isPublic) && "opacity-60")} />
      ) : (
        <span className="flex aspect-square w-full items-center justify-center bg-linear-to-br from-primary-soft to-primary-soft/40 text-5xl font-bold text-primary">{member.name.slice(0, 1).toUpperCase()}</span>
      )}
      {/* নম্বর — চাপলে নতুন জায়গা বাছা, বাকিরা নিজে সরে */}
      <label className="absolute top-2 left-2 inline-flex items-center gap-0.5 rounded-md bg-surface/95 py-0.5 pr-1 pl-2 text-xs font-bold text-primary shadow-card focus-within:ring-2 focus-within:ring-primary/40">
        <span className="sr-only">Position of {member.name}</span>
        <select data-member-position value={index + 1} onChange={(e) => onPosition(member, Number(e.target.value))} className="cursor-pointer appearance-none bg-transparent pr-3.5 tabular-nums outline-none">
          {Array.from({ length: count }, (_, at) => (
            <option key={at} value={at + 1}>
              #{at + 1}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none -ml-3.5 h-3 w-3" aria-hidden="true" />
      </label>
      {member.isOverLimit ? (
        <span data-member-locked className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-md bg-warning px-2 py-0.5 text-xs font-bold text-white">
          <Lock className="h-3 w-3" aria-hidden="true" />
          Hidden · Free plan
        </span>
      ) : (
        !member.isPublic && (
          <span data-member-private className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-md bg-foreground/80 px-2 py-0.5 text-xs font-bold text-background">
            <EyeOff className="h-3 w-3" aria-hidden="true" />
            Only you
          </span>
        )
      )}
    </div>
    <div className="flex flex-1 flex-col gap-1.5 p-3">
      <p className="font-bold wrap-break-word">{member.name}</p>
      <p className="flex items-center gap-1.5 text-sm font-semibold text-primary">
        <BriefcaseBusiness className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="min-w-0 wrap-break-word">{member.designation}</span>
      </p>
      {(member.experienceYears || member.qualification) && (
        <p className="flex items-start gap-1.5 text-xs text-muted">
          <GraduationCap className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="min-w-0">{[member.experienceYears && `${member.experienceYears} years`, member.qualification].filter(Boolean).join(" · ")}</span>
        </p>
      )}
      {member.skills.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {member.skills.map((skill) => (
            <span key={skill} className="rounded bg-background px-1.5 py-0.5 text-[11px] font-medium text-muted">
              {skill}
            </span>
          ))}
        </div>
      )}
    </div>
    {/* Edit আর ⋯ — ক্রম, লুকানো, মোছা (ফোনে নিচ থেকে ওঠা sheet) */}
    <div className="flex items-center gap-2 border-t border-border p-2">
      <Button variant="secondary" size="sm" data-member-edit onClick={() => onEdit(member)} className="min-w-0 flex-1">
        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
        Edit
      </Button>
      <ProjectMenu
        title={member.name}
        items={[
          { key: "toggle", label: member.isPublic ? "Hide from public page" : "Show on public page", icon: member.isPublic ? EyeOff : Eye, onClick: () => onToggle(member) },
          { key: "delete", label: "Remove", icon: Trash2, onClick: () => onDelete(member), isDanger: true },
        ].filter(Boolean)}
      />
    </div>
  </li>
);

// Team — শুধু company; মোট কতজন, সদস্যের card, ক্রম, লুকানো; public পাতায় Portfolio র নিচে "আমাদের দল"
const EngineerTeamPage = () => {
  const { data, isLoading, error } = useGetEngineerTeamQuery();
  const [moveMember] = useMoveTeamMemberMutation();
  const [updateMember] = useUpdateTeamMemberMutation();
  const [removeMember, { isLoading: isRemoving }] = useRemoveTeamMemberMutation();
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const team = data?.data;

  if (isLoading) return <Skeleton className="h-72 w-full" />;
  if (error || !team) return <p className="text-sm text-danger">{getErrorMessage(error, "Could not load your team.")}</p>;
  const { members } = team;
  const shownCount = members.filter(({ isPublic, isOverLimit }) => isPublic && !isOverLimit).length;

  const isFull = team.limit !== null && members.length >= team.limit;
  const position = async (member, next) => {
    try {
      await moveMember({ id: member._id, position: next }).unwrap();
      toast.success(`${member.name} is now #${next}`);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not change the order."));
    }
  };
  const toggle = async (member) => {
    try {
      await updateMember({ id: member._id, name: member.name, designation: member.designation, experienceYears: member.experienceYears, qualification: member.qualification, skills: member.skills, bio: member.bio, photo: member.photo, isPublic: !member.isPublic }).unwrap();
      toast.success(member.isPublic ? "Hidden from your public page" : "Shown on your public page");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update."));
    }
  };
  const remove = async () => {
    try {
      await removeMember(deleting._id).unwrap();
      toast.success("Member removed");
      setDeleting(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not remove."));
    }
  };

  return (
    <div data-team className="@container flex flex-col gap-4">
      <section className="relative isolate overflow-hidden rounded-2xl bg-linear-to-br from-sidebar via-sidebar to-sidebar-end p-4 shadow-card @xl:p-5">
        <div className="absolute -top-16 -right-10 -z-10 h-48 w-48 rounded-full bg-sidebar-accent/15 blur-3xl" aria-hidden="true" />
        <div className="flex flex-col gap-4 @3xl:flex-row @3xl:items-end @3xl:justify-between">
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-sidebar-foreground @xl:text-2xl">Team</h1>
            <p className="mt-0.5 max-w-xl text-sm text-sidebar-foreground/75">Show clients the people behind your work — engineers, architects and site managers. They appear on your public page under your portfolio.</p>
            <p data-team-count className="mt-3 text-sm font-semibold text-sidebar-foreground">
              Team of {members.length} · {shownCount} on your public page
            </p>
          </div>
          <div className="flex flex-col gap-2 @md:items-end">
            {/* package এর সীমা */}
            <p data-team-plan className="rounded-lg border border-sidebar-foreground/15 bg-sidebar-foreground/8 px-3 py-2 text-sm text-sidebar-foreground">
              {team.limit === null ? (
                <span className="font-semibold">Pro: unlimited members</span>
              ) : (
                <>
                  <span className="font-semibold">Free plan: up to {team.limit} members</span> · {Math.min(members.length, team.limit)} / {team.limit} added
                </>
              )}
            </p>
            <button type="button" data-member-add disabled={isFull} onClick={() => setEditing({})} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-sidebar-accent px-4 text-sm font-bold whitespace-nowrap text-sidebar transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add member
            </button>
          </div>
        </div>
      </section>

      {isFull && (
        <p data-team-upgrade className="flex items-start gap-2 rounded-xl border border-warning/30 bg-warning-soft/70 px-3 py-2.5 text-sm text-warning-foreground">
          <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {members.length > team.limit ? `Free plan shows the first ${team.limit} people — put the ones you want at the top, or ` : `You have added ${team.limit} of ${team.limit} members on the Free plan. `}
            <Link href="/engineer/plan" className="font-semibold underline">
              upgrade for unlimited
            </Link>
            .
          </span>
        </p>
      )}

      {members.length === 0 ? (
        <section data-team-empty className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-surface px-4 py-10 text-center shadow-card">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <Users className="h-8 w-8" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-bold">Add your key people</h2>
            <p className="mt-1 max-w-md text-sm text-muted">Clients trust a firm more when they see who will design and build their home — a photo, the designation and the experience is enough.</p>
          </div>
          <Button onClick={() => setEditing({})} disabled={isFull}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add member
          </Button>
        </section>
      ) : (
        <ul data-team-grid className="grid grid-cols-2 gap-3 @2xl:grid-cols-3 @4xl:grid-cols-4">
          {members.map((member, index) => (
            <MemberCard key={member._id} member={member} index={index} count={members.length} onEdit={setEditing} onPosition={position} onToggle={toggle} onDelete={setDeleting} />
          ))}
        </ul>
      )}

      {editing && (
        <Drawer title={editing._id ? "Edit member" : "Add member"} subtitle={editing._id ? editing.name : "A person in your team"} size="md" onClose={() => setEditing(null)}>
          <MemberForm member={editing._id ? editing : null} designations={team.designations} />
        </Drawer>
      )}
      {deleting && <ConfirmDialog title={`Remove ${deleting.name}?`} message="They will be removed from your team list and your public page." confirmLabel="Remove" isLoading={isRemoving} onConfirm={remove} onClose={() => setDeleting(null)} />}
    </div>
  );
};

export default EngineerTeamPage;
