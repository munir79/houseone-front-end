"use client";

import { useState } from "react";
import { GitMerge, ListPlus, ListX, Pencil, Plus, Sparkles, Trash2, Wrench } from "lucide-react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import Select from "@/components/ui/Select";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { dateText } from "@/lib/staffBilling";
import { useAddWorkTypeMutation, useDeleteWorkTypeMutation, useGetWorkTypesQuery, useMergeWorkTypeMutation, useUpdateWorkTypeMutation } from "@/redux/api/staffApi";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "main", label: "Main list" },
  { key: "added", label: "By mistris" },
];
const iconButton = "inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors disabled:opacity-40";

// নাম লেখা — নতুন ধরন বা নাম বদল
const NameModal = ({ type, onClose }) => {
  const [name, setName] = useState(type?.name ?? "");
  const [nameEn, setNameEn] = useState(type?.nameEn ?? "");
  const [add, { isLoading: isAdding }] = useAddWorkTypeMutation();
  const [update, { isLoading: isSaving }] = useUpdateWorkTypeMutation();
  const save = async () => {
    try {
      if (type) await update({ id: type.id, name, nameEn }).unwrap();
      else await add({ name, nameEn }).unwrap();
      toast.success(type ? "Name changed" : "Added to the main list");
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't save"));
    }
  };
  return (
    <Modal title={type ? "Rename work type" : "Add a work type"} onClose={onClose}>
      <div className="flex flex-col gap-4">
        <p className="text-sm text-muted">Mistris and customers see the Bangla name. The English name helps search.</p>
        <Input id="typeName" label="Bangla name" maxLength={40} value={name} onChange={(e) => setName(e.target.value)} />
        <Input id="typeNameEn" label="English name (optional)" maxLength={40} value={nameEn} onChange={(e) => setNameEn(e.target.value)} />
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button data-type-save disabled={!name.trim()} isLoading={isAdding || isSaving} onClick={save}>
            {type ? "Save" : "Add"}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

// জোড়া — এই ধরনের সব মিস্ত্রি আর job অন্যটায়; এটা মুছে যায়
const MergeModal = ({ type, rows, onClose }) => {
  const [into, setInto] = useState(type.lookAlike?.id ? String(type.lookAlike.id) : "");
  const [merge, { isLoading }] = useMergeWorkTypeMutation();
  const target = rows.find((row) => String(row.id) === into);
  const send = async () => {
    try {
      const result = (await merge({ id: type.id, into }).unwrap()).data;
      toast.success(`Merged — ${result.mistris} mistris and ${result.jobs} jobs moved`);
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't merge"));
    }
  };
  return (
    <Modal title="Merge work type" onClose={onClose}>
      <div className="flex flex-col gap-4">
        <p className="text-sm text-muted">
          Everything on <span className="font-semibold text-foreground">{type.name}</span> ({type.mistris} mistris, {type.jobs} jobs, their photos) moves to the one you pick. Then “{type.name}” is deleted. This can&apos;t be undone.
        </p>
        <Select
          id="mergeInto"
          label="Move into"
          placeholder="Pick a work type"
          value={into}
          onChange={(e) => setInto(e.target.value)}
          options={rows.filter((row) => row.id !== type.id).map((row) => ({ value: String(row.id), label: `${row.name}${row.nameEn ? ` (${row.nameEn})` : ""}${row.isDefault ? "" : " — added"}` }))}
        />
        {target && (
          <p className="rounded-xl bg-canvas px-3 py-2 text-sm">
            “{type.name}” → <span className="font-semibold">“{target.name}”</span>
          </p>
        )}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="danger" data-merge-confirm disabled={!into} isLoading={isLoading} onClick={send}>
            <GitMerge className="h-4 w-4" aria-hidden="true" />
            Merge
          </Button>
        </div>
      </div>
    </Modal>
  );
};

// মিস্ত্রির কাজের ধরন — নাম বদল, শুরুর তালিকায় তোলা, জোড়া, মুছে ফেলা
export default function StaffWorkTypesPage() {
  const { data, isLoading } = useGetWorkTypesQuery();
  const [update] = useUpdateWorkTypeMutation();
  const [remove, { isLoading: isDeleting }] = useDeleteWorkTypeMutation();
  const [filter, setFilter] = useState("all");
  const [modal, setModal] = useState(null);
  const rows = data?.data?.rows ?? [];
  const shown = rows.filter((row) => filter === "all" || (filter === "main" ? row.isDefault : !row.isDefault));
  const addedCount = rows.filter((row) => !row.isDefault).length;

  const toggleMain = async (row) => {
    try {
      await update({ id: row.id, isDefault: !row.isDefault }).unwrap();
      toast.success(row.isDefault ? "Removed from the main list" : "Added to the main list");
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't change"));
    }
  };
  const confirmDelete = async () => {
    try {
      await remove(modal.type.id).unwrap();
      toast.success("Deleted");
      setModal(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't delete"));
    }
  };

  return (
    <div data-staff-work-types className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Mistri work types</h1>
          <p className="text-sm text-muted">The main list shows on every search page. Types mistris add show only when someone has picked them.</p>
        </div>
        <Button data-type-add onClick={() => setModal({ kind: "name" })}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add work type
        </Button>
      </div>

      <div role="tablist" className="flex w-full gap-1 rounded-2xl bg-surface p-1 shadow-card ring-1 ring-border sm:w-fit">
        {FILTERS.map(({ key, label }) => (
          <button key={key} type="button" role="tab" aria-selected={filter === key} data-type-filter={key} onClick={() => setFilter(key)} className={cn("inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold transition-colors sm:flex-none", filter === key ? "bg-primary text-primary-foreground" : "text-muted hover:bg-primary-soft hover:text-foreground")}>
            {label}
            {key === "added" && addedCount > 0 && <span className={cn("rounded-full px-1.5 text-xs tabular-nums", filter === key ? "bg-primary-foreground/20" : "bg-canvas")}>{addedCount}</span>}
          </button>
        ))}
      </div>

      {isLoading ? (
        <Skeleton className="h-96 w-full rounded-2xl" />
      ) : shown.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl bg-surface px-4 py-14 text-center shadow-card ring-1 ring-border">
          <Wrench className="h-8 w-8 text-primary" aria-hidden="true" />
          <p className="font-semibold">Nothing here</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {shown.map((row) => {
            const inUse = row.mistris > 0 || row.jobs > 0;
            return (
              <li key={row.id} data-type-row={row.id} className="flex flex-col gap-3 rounded-2xl bg-surface p-4 shadow-card ring-1 ring-border md:flex-row md:items-center">
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <p className="flex flex-wrap items-center gap-2">
                    <span className="font-bold">{row.name}</span>
                    {row.nameEn && <span className="text-sm text-muted">{row.nameEn}</span>}
                    {row.isDefault ? <span className="rounded-full bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary">Main list</span> : <span className="rounded-full bg-info-soft px-2 py-0.5 text-xs font-semibold text-info-foreground">Added</span>}
                  </p>
                  <p className="text-xs text-muted">
                    {row.mistris} {row.mistris === 1 ? "mistri" : "mistris"} · {row.jobs} {row.jobs === 1 ? "job" : "jobs"}
                    {row.addedBy && ` · by ${row.addedBy}, ${dateText(row.createdAt)}`}
                  </p>
                  {row.lookAlike && (
                    <button type="button" data-type-lookalike onClick={() => setModal({ kind: "merge", type: row })} className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-warning-soft px-2.5 py-1 text-xs font-semibold text-warning-foreground">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      Looks like “{row.lookAlike.name}” — merge?
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button type="button" data-type-action="rename" onClick={() => setModal({ kind: "name", type: row })} className={cn(iconButton, "bg-primary-soft text-primary hover:bg-border")}>
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    Rename
                  </button>
                  <button type="button" data-type-action="main" onClick={() => toggleMain(row)} className={cn(iconButton, "bg-primary-soft text-primary hover:bg-border")}>
                    {row.isDefault ? <ListX className="h-3.5 w-3.5" aria-hidden="true" /> : <ListPlus className="h-3.5 w-3.5" aria-hidden="true" />}
                    {row.isDefault ? "Off main list" : "To main list"}
                  </button>
                  <button type="button" data-type-action="merge" onClick={() => setModal({ kind: "merge", type: row })} className={cn(iconButton, "bg-primary-soft text-primary hover:bg-border")}>
                    <GitMerge className="h-3.5 w-3.5" aria-hidden="true" />
                    Merge
                  </button>
                  <button type="button" data-type-action="delete" disabled={inUse} title={inUse ? "In use — merge it instead" : ""} onClick={() => setModal({ kind: "delete", type: row })} className={cn(iconButton, "bg-danger-soft text-danger-foreground hover:opacity-90")}>
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {modal?.kind === "name" && <NameModal type={modal.type} onClose={() => setModal(null)} />}
      {modal?.kind === "merge" && <MergeModal type={modal.type} rows={rows} onClose={() => setModal(null)} />}
      {modal?.kind === "delete" && (
        <Modal title="Delete work type" onClose={() => setModal(null)}>
          <div className="flex flex-col gap-4">
            <p className="text-sm text-muted">
              Delete <span className="font-semibold text-foreground">{modal.type.name}</span>? No one uses it.
            </p>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button variant="secondary" onClick={() => setModal(null)}>
                Cancel
              </Button>
              <Button variant="danger" data-delete-confirm isLoading={isDeleting} onClick={confirmDelete}>
                Delete
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
