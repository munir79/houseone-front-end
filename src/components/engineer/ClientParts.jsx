"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarClock, CheckCircle2, ExternalLink, FolderPlus, History, MessageCircle, MessageSquareQuote, NotebookPen, Pencil, Phone, StickyNote, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Panel } from "@/components/provider/FormParts";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useDrawerClose } from "@/components/ui/Drawer";
import Input from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import Select from "@/components/ui/Select";
import Skeleton from "@/components/ui/Skeleton";
import Textarea from "@/components/ui/Textarea";
import { BUDGETS, BUILD_NEEDS, labelOfEn } from "@/lib/buildOptions";
import { cn } from "@/lib/cn";
import { DISTRICT_OPTIONS_EN } from "@/lib/districts";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { whatsappLink } from "@/lib/mistriOptions";
import { useAddEngineerClientNoteMutation, useCreateEngineerClientMutation, useDeleteEngineerClientMutation, useDoneEngineerFollowUpMutation, useGetEngineerClientQuery, useUpdateEngineerClientMutation } from "@/redux/features/engineer/engineerApi";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const BD_OFFSET = 6 * 3600000;
const DAY = 86400000;
export const bdDayOf = (time) => new Date(new Date(time).getTime() + BD_OFFSET).toISOString().slice(0, 10);
export const dayText = (value) => {
  const date = new Date(new Date(value).getTime() + BD_OFFSET);
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`;
};
const dayPlus = (now, days) => bdDayOf(now + days * DAY);

export const STATUSES = [
  { value: "new", label: "New", className: "bg-info-soft text-info-foreground ring-info/25" },
  { value: "talked", label: "Talked", className: "bg-primary-soft text-primary ring-primary/20" },
  { value: "site_visit", label: "Site visit", className: "bg-violet/10 text-violet ring-violet/25" },
  { value: "quoted", label: "Quoted", className: "bg-warning-soft text-warning-foreground ring-warning/30" },
  { value: "won", label: "Won", className: "bg-success-soft text-success-foreground ring-success/25" },
  { value: "lost", label: "Lost", className: "bg-background text-muted ring-border" },
];
const statusOf = (value) => STATUSES.find((status) => status.value === value) ?? STATUSES[0];

export const ClientStatus = ({ status }) => {
  const { label, className } = statusOf(status);
  return (
    <span data-client-status={status} className={cn("inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1", className)}>
      {status === "won" && <CheckCircle2 className="mr-1 h-3 w-3" aria-hidden="true" />}
      {label}
    </span>
  );
};

// পরের ফোন — আজ / কাল / দেরি / তারিখ
export const followUpText = (value, now) => {
  if (!value) return null;
  const days = Math.round((Date.parse(`${bdDayOf(value)}T00:00:00Z`) - Date.parse(`${bdDayOf(now)}T00:00:00Z`)) / DAY);
  if (days < 0) return { text: `Overdue ${-days} ${days === -1 ? "day" : "days"}`, tone: "danger" };
  if (days === 0) return { text: "Today", tone: "warning" };
  if (days === 1) return { text: "Tomorrow", tone: "muted" };
  return { text: dayText(value), tone: "muted" };
};

export const initialsOf = (name) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

const needOptions = [{ value: "", label: "Not sure yet" }, ...BUILD_NEEDS.map(({ value, labelEn }) => ({ value, label: labelEn }))];
const budgetOptions = BUDGETS.map(({ value, labelEn }) => ({ value, label: labelEn }));

// পরের ফোনের দিন — চাপে কাল, ৩ দিন, ১ সপ্তাহ; বা নিজে তারিখ
const FollowUpPicker = ({ value, onChange, now, allowNone = true }) => (
  <div className="flex flex-col gap-2">
    <div className="flex flex-wrap gap-1.5">
      {[
        { label: "Tomorrow", days: 1 },
        { label: "In 3 days", days: 3 },
        { label: "In a week", days: 7 },
      ].map(({ label, days }) => (
        <button key={label} type="button" data-follow-quick={days} onClick={() => onChange(dayPlus(now, days))} className={cn("min-h-8 rounded-full border px-3 text-xs font-semibold transition-colors", value === dayPlus(now, days) ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface text-muted hover:border-primary hover:text-primary")}>
          {label}
        </button>
      ))}
      {allowNone && (
        <button type="button" onClick={() => onChange("")} className={cn("min-h-8 rounded-full border px-3 text-xs font-semibold transition-colors", !value ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface text-muted hover:border-primary hover:text-primary")}>
          No follow-up
        </button>
      )}
    </div>
    <Input id="followUpDate" type="date" aria-label="Follow-up date" min={dayPlus(now, 0)} value={value} onChange={(e) => onChange(e.target.value)} />
  </div>
);

// নতুন গ্রাহক বা বদলানো — drawer এর ভেতরে
export const ClientForm = ({ client = null, now, onSaved, onDuplicate }) => {
  const close = useDrawerClose();
  const [values, setValues] = useState(() => ({
    name: client?.name ?? "",
    phone: client?.phone ?? "",
    need: client?.need ?? "",
    areaName: client?.areaName ?? "",
    district: client?.district ?? "",
    budget: client?.budget ?? "",
    status: client?.status ?? "new",
    followUpAt: client?.followUpAt ? bdDayOf(client.followUpAt) : "",
    note: "",
  }));
  const [errors, setErrors] = useState({});
  const [createClient, { isLoading: isCreating }] = useCreateEngineerClientMutation();
  const [updateClient, { isLoading: isUpdating }] = useUpdateEngineerClientMutation();
  const set = (patch) => setValues((prev) => ({ ...prev, ...patch }));
  const change = (field) => (e) => {
    set({ [field]: e.target.value });
    setErrors(({ [field]: removed, ...rest }) => rest);
  };

  const save = async (event) => {
    event.preventDefault();
    const next = {};
    if (!values.name.trim()) next.name = "Enter the client's name";
    if (!/^01[3-9]\d{8}$/.test(values.phone.replace(/[\s-]/g, ""))) next.phone = "Enter a valid mobile number";
    setErrors(next);
    if (Object.keys(next).length) return;
    const body = { ...values, phone: values.phone.replace(/[\s-]/g, "") };
    try {
      const { data } = client ? await updateClient({ id: client._id, ...body }).unwrap() : await createClient(body).unwrap();
      toast.success(client ? "Client saved" : "Client added");
      onSaved?.(data);
      if (!onSaved) close();
    } catch (err) {
      if (err?.data?.code === "DUPLICATE") return onDuplicate?.(body.phone, getErrorMessage(err));
      toast.error(getErrorMessage(err, "Could not save."));
    }
    return undefined;
  };

  return (
    <form data-client-form onSubmit={save} noValidate className="flex flex-col gap-4">
      <Panel icon={Phone} title="Who">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input id="clientName" label="Name" placeholder="e.g. Rahim Uddin" maxLength={60} value={values.name} onChange={change("name")} error={errors.name} />
          <Input id="clientPhone" type="tel" inputMode="tel" label="Mobile" placeholder="01XXXXXXXXX" value={values.phone} onChange={change("phone")} error={errors.phone} />
        </div>
      </Panel>
      <Panel icon={NotebookPen} title="The work (optional)">
        <div className="grid gap-4 sm:grid-cols-2">
          <Select id="clientNeed" label="Work type" options={needOptions} value={values.need} onChange={change("need")} />
          <Select id="clientBudget" label="Budget" options={budgetOptions} value={values.budget} onChange={change("budget")} />
          <Input id="clientArea" label="Area" placeholder="e.g. Mirpur 10" maxLength={80} value={values.areaName} onChange={change("areaName")} />
          <Select id="clientDistrict" label="District" placeholder="Select" options={DISTRICT_OPTIONS_EN} value={values.district} onChange={change("district")} />
        </div>
      </Panel>
      {!client && (
        <Panel icon={CalendarClock} title="Status and follow-up">
          <div className="flex flex-wrap gap-1.5">
            {STATUSES.map(({ value, label }) => (
              <button key={value} type="button" data-form-status={value} onClick={() => set({ status: value })} className={cn("min-h-9 rounded-full border px-3 text-sm font-semibold transition-colors", values.status === value ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface text-muted hover:border-primary")}>
                {label}
              </button>
            ))}
          </div>
          <FollowUpPicker value={values.followUpAt} onChange={(followUpAt) => set({ followUpAt })} now={now} />
          <Textarea id="clientNote" label="Note" rows={3} maxLength={1000} placeholder="What did you talk about?" value={values.note} onChange={change("note")} />
        </Panel>
      )}
      <div data-form-actions className="sticky bottom-0 z-20 -mx-4 -mb-5 flex justify-end gap-2 border-t border-border bg-canvas/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <Button variant="secondary" onClick={() => (client && onSaved ? onSaved(null) : close())}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isCreating || isUpdating} className="flex-1 sm:flex-none">
          {client ? "Save" : "Add client"}
        </Button>
      </div>
    </form>
  );
};

// আজকের ফোন শেষ — পরের দিন আর ছোট নোট
export const FollowUpDoneModal = ({ client, now, onClose }) => {
  const [nextAt, setNextAt] = useState("");
  const [note, setNote] = useState("");
  const [done, { isLoading }] = useDoneEngineerFollowUpMutation();
  const save = async () => {
    try {
      await done({ id: client._id, nextAt, note }).unwrap();
      toast.success(nextAt ? `Next follow-up on ${dayText(Date.parse(`${nextAt}T00:00:00Z`) - BD_OFFSET)}` : "Follow-up done");
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not save."));
    }
  };
  return (
    <Modal title={`Follow-up with ${client.name}`} onClose={onClose}>
      <div data-followup-modal className="flex flex-col gap-4 pb-2">
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">Next follow-up</span>
          <FollowUpPicker value={nextAt} onChange={setNextAt} now={now} />
        </div>
        <Textarea id="followNote" label="What happened? (optional)" rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
        <Button data-followup-save isLoading={isLoading} onClick={save}>
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          Mark done
        </Button>
      </div>
    </Modal>
  );
};

const NOTE_ICON = { note: StickyNote, status: History, followup: CalendarClock };

// একজন গ্রাহক — যোগাযোগ, অবস্থা এক চাপে, পরের ফোন, নোটের ইতিহাস, কাজ পেলে পরের ধাপ
export const ClientDetail = ({ id, now, onDeleted }) => {
  const close = useDrawerClose();
  const { data, isLoading, error } = useGetEngineerClientQuery(id, { refetchOnMountOrArgChange: true });
  const [updateClient, { isLoading: isUpdating }] = useUpdateEngineerClientMutation();
  const [addNote, { isLoading: isNoting }] = useAddEngineerClientNoteMutation();
  const [deleteClient, { isLoading: isDeleting }] = useDeleteEngineerClientMutation();
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [note, setNote] = useState("");
  const client = data?.data;

  if (isLoading) return <Skeleton className="h-72 w-full" />;
  if (error || !client) return <p className="text-sm text-danger">{getErrorMessage(error, "Client not found.")}</p>;
  if (isEditing) return <ClientForm client={client} now={now} onSaved={() => setIsEditing(false)} />;

  const update = async (patch, message) => {
    try {
      await updateClient({ id: client._id, ...patch }).unwrap();
      if (message) toast.success(message);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not save."));
    }
  };
  const saveNote = async () => {
    if (!note.trim()) return;
    try {
      await addNote({ id: client._id, text: note.trim() }).unwrap();
      setNote("");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not add the note."));
    }
  };
  const remove = async () => {
    try {
      await deleteClient(client._id).unwrap();
      toast.success("Client deleted");
      onDeleted?.();
      close();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not delete."));
    }
  };
  const follow = followUpText(client.followUpAt, now);
  const facts = [labelOfEn(BUILD_NEEDS, client.need), [client.areaName, client.district].filter(Boolean).join(", "), client.budget && labelOfEn(BUDGETS, client.budget)].filter(Boolean);

  return (
    <div data-client-detail className="flex flex-col gap-4">
      {/* কে — আর এক চাপে ফোন */}
      <section className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card">
        <div className="flex items-start gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-primary to-sidebar-end text-base font-bold text-primary-foreground">{initialsOf(client.name)}</span>
          <div className="min-w-0 flex-1">
            <p className="text-lg font-bold wrap-break-word">{client.name}</p>
            <p className="text-sm text-muted tabular-nums">{client.phone}</p>
            {facts.length > 0 && <p className="mt-0.5 text-sm text-muted">{facts.join(" · ")}</p>}
          </div>
          <Button variant="ghost" size="sm" aria-label="Edit details" data-client-edit onClick={() => setIsEditing(true)}>
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <a href={`tel:${client.phone}`} data-client-call className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">
            <Phone className="h-4 w-4" aria-hidden="true" />
            Call
          </a>
          <a href={whatsappLink(client.phone, `আসসালামু আলাইকুম ${client.name},`)} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-primary/30 bg-primary-soft px-4 text-sm font-semibold text-primary hover:border-primary">
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            WhatsApp
          </a>
        </div>
        {client.source === "lead" && client.postCode && (
          <Link href={`/engineer/posts/${client.postCode}`} className="flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            Came from a Grihox lead — open it
          </Link>
        )}
      </section>

      {/* অবস্থা — এক চাপে */}
      <section className="flex flex-col gap-2">
        <p className="text-sm font-semibold">Status</p>
        <div className="flex flex-wrap gap-1.5">
          {STATUSES.map(({ value, label }) => (
            <button key={value} type="button" data-set-status={value} disabled={isUpdating} onClick={() => client.status !== value && update({ status: value }, `Marked ${label}`)} className={cn("min-h-9 rounded-full border px-3 text-sm font-semibold transition-colors", client.status === value ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface text-muted hover:border-primary hover:text-primary")}>
              {label}
            </button>
          ))}
        </div>
      </section>

      {/* কাজ পেলে — পরের ধাপ */}
      {client.status === "won" && (
        <section data-client-won className="flex flex-col gap-2 rounded-xl border border-success/30 bg-success-soft/50 p-3">
          <p className="text-sm font-bold text-success-foreground">You won this work 🎉 — when it is done:</p>
          <div className="grid gap-2 sm:grid-cols-2">
            <Link href="/engineer/projects?add=1" className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-surface px-3 text-sm font-semibold text-primary shadow-card hover:bg-primary-soft">
              <FolderPlus className="h-4 w-4" aria-hidden="true" />
              Add as project
            </Link>
            <Link href="/engineer/reviews?tab=requests" className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-surface px-3 text-sm font-semibold text-primary shadow-card hover:bg-primary-soft">
              <MessageSquareQuote className="h-4 w-4" aria-hidden="true" />
              Ask for feedback
            </Link>
          </div>
        </section>
      )}

      {/* পরের ফোন */}
      {client.status !== "won" && client.status !== "lost" && (
        <section className="flex flex-col gap-2">
          <p className="flex items-center justify-between text-sm font-semibold">
            Next follow-up
            {follow && <span className={cn("text-xs", follow.tone === "danger" ? "text-danger" : follow.tone === "warning" ? "text-warning-foreground" : "text-muted")}>{follow.text}</span>}
          </p>
          <FollowUpPicker value={client.followUpAt ? bdDayOf(client.followUpAt) : ""} onChange={(followUpAt) => update({ followUpAt }, followUpAt ? "Follow-up set" : "Follow-up cleared")} now={now} />
        </section>
      )}

      {/* নোট — নতুন আগে; অবস্থা বদলও এখানে */}
      <section className="flex flex-col gap-2">
        <p className="text-sm font-semibold">Notes</p>
        <div className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-2">
          <Textarea id="clientNewNote" aria-label="New note" rows={2} maxLength={1000} placeholder="e.g. Saw the site, budget 80 lakh, wants 6 floors" value={note} onChange={(e) => setNote(e.target.value)} />
          <Button size="sm" data-client-note-save isLoading={isNoting} disabled={!note.trim()} onClick={saveNote} className="self-end">
            Add note
          </Button>
        </div>
        <ol data-client-notes className="flex flex-col">
          {client.notes.map((item) => {
            const Icon = NOTE_ICON[item.kind] ?? StickyNote;
            return (
              <li key={item._id} className="flex gap-3 border-l-2 border-border py-2 pl-3">
                <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", item.kind === "note" ? "text-primary" : "text-muted")} aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className={cn("block text-sm wrap-break-word", item.kind === "note" ? "text-foreground" : "text-muted")}>{item.text}</span>
                  <span className="block text-[11px] text-muted">{dayText(item.at)}</span>
                </span>
              </li>
            );
          })}
        </ol>
      </section>

      <Button variant="ghost" size="sm" data-client-delete onClick={() => setIsDeleteOpen(true)} className="self-start text-danger hover:bg-danger-soft">
        <Trash2 className="h-4 w-4" aria-hidden="true" />
        Delete client
      </Button>
      {isDeleteOpen && <ConfirmDialog title={`Delete ${client.name}?`} message="Their notes and history are deleted too. This only removes them from your own list." isLoading={isDeleting} onConfirm={remove} onClose={() => setIsDeleteOpen(false)} />}
    </div>
  );
};
