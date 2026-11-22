"use client";

import { useState } from "react";
import { Archive, ArchiveRestore, Landmark, Pencil, Plus, Smartphone, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { CLOSE_DAY_OPTIONS } from "@/components/samity/CreateSamityModal";
import { AccountModal } from "@/components/samity/FundModals";
import SamityShell from "@/components/samity/SamityShell";
import ActionMenu from "@/components/ui/ActionMenu";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import FormSection from "@/components/ui/FormSection";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import { formatMoney } from "@/lib/formatMoney";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { accountKindLabel, monthName } from "@/lib/samityOptions";
import { useDeleteSamityAccountMutation, useUpdateSamityAccountMutation, useUpdateSamityMutation } from "@/redux/features/samity/samityApi";

// সমিতির ব্যাংক ও মোবাইল ব্যাংকিং — যোগ, বদল, বন্ধ (ব্যালান্স ০ হলে), মোছা (লেনদেন না হলে)
const Accounts = ({ samity, canEdit }) => {
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [updateAccount] = useUpdateSamityAccountMutation();
  const [deleteAccount, { isLoading: isDeleting }] = useDeleteSamityAccountMutation();

  const handleArchive = async (account) => {
    try {
      await updateAccount({ id: samity._id, accountId: account._id, isArchived: !account.isArchived }).unwrap();
      toast.success(account.isArchived ? `${account.name} আবার চালু হয়েছে` : `${account.name} বন্ধ হয়েছে`);
    } catch (err) {
      toast.error(getErrorMessage(err, "বদলানো যায়নি।"));
    }
  };

  const handleDelete = async () => {
    try {
      await deleteAccount({ id: samity._id, accountId: deleting._id }).unwrap();
      toast.success("account মুছে গেছে");
      setDeleting(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "মোছা যায়নি।"));
    }
  };

  return (
    <Card flush className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
        <div className="min-w-0">
          <h2 className="text-base font-bold">ব্যাংক ও মোবাইল ব্যাংকিং</h2>
          <p className="text-xs text-muted">সমিতির টাকা যেসব account এ থাকে। না থাকলে শুধু হাতের নগদের হিসাব চলে।</p>
        </div>
        {canEdit && (
          <Button size="sm" onClick={() => setEditing("new")}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            account যোগ
          </Button>
        )}
      </div>
      {samity.accounts.length === 0 ? (
        <p className="px-4 py-6 text-center text-sm text-muted">কোনো account নেই।</p>
      ) : (
        <ul data-samity-accounts className="divide-y divide-border">
          {samity.accounts.map((account) => {
            const Icon = account.kind === "Mobile" ? Smartphone : Landmark;
            return (
              <li key={account._id} data-samity-account={account.name} className="flex items-center justify-between gap-3 px-4 py-3">
                <span className="flex min-w-0 items-start gap-3">
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                      <span className="wrap-break-word">{account.name}</span>
                      {account.isArchived && <Badge variant="info">বন্ধ</Badge>}
                    </span>
                    <span className="block text-xs text-muted">
                      {accountKindLabel(account.kind)}
                      {account.number ? ` · ${account.number}` : ""} · শুরুতে {formatMoney(account.opening)}
                    </span>
                  </span>
                </span>
                {canEdit && (
                  <ActionMenu
                    label={`${account.name} actions`}
                    alwaysMenu
                    items={[
                      { key: "edit", label: "বদলান", icon: Pencil, onClick: () => setEditing(account) },
                      { key: "archive", label: account.isArchived ? "আবার চালু" : "বন্ধ করুন", icon: account.isArchived ? ArchiveRestore : Archive, onClick: () => handleArchive(account) },
                      { key: "delete", label: "মুছুন", icon: Trash2, onClick: () => setDeleting(account) },
                    ]}
                  />
                )}
              </li>
            );
          })}
        </ul>
      )}
      <p className="border-t border-border px-4 py-2.5 text-xs text-muted">account বন্ধ করতে আগে টাকা সরিয়ে ব্যালান্স ০ করুন। লেনদেন হয়ে থাকলে মোছা যায় না, শুধু বন্ধ করা যায় — পুরনো হিসাব থেকে যায়।</p>
      {editing && <AccountModal samity={samity} account={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
      {deleting && <ConfirmDialog title={`${deleting.name} মুছবেন?`} message="এই account এ কোনো লেনদেন না থাকলেই মোছা যায়।" isLoading={isDeleting} onConfirm={handleDelete} onClose={() => setDeleting(null)} />}
    </Card>
  );
};

// সমিতির সেটিং — নাম, ঠিকানা, ব্লক, হিসাব বন্ধের দিন; শুরুর নগদ কোনো মাস বন্ধের আগ পর্যন্ত
const Settings = ({ samity, can }) => {
  const canEdit = can("settings");
  const activeMembers = samity.members.filter(({ status, user }) => status === "Active" && user);
  const [values, setValues] = useState({ name: samity.name, marketName: samity.marketName, area: samity.area, city: samity.city, address: samity.address, totalFloors: String(samity.totalFloors), blocks: samity.blocks.join(", "), closeDay: String(samity.closeDay) });
  const [cash, setCash] = useState(samity.openingCash.map(({ holder, amount }) => ({ holder, amount: String(amount) })));
  const [update, { isLoading }] = useUpdateSamityMutation();
  const change = (field) => (e) => setValues((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await update({
        id: samity._id,
        ...values,
        totalFloors: Number(values.totalFloors) || 1,
        closeDay: Number(values.closeDay),
        ...(samity.hasClosedMonth ? {} : { openingCash: cash.filter(({ holder }) => holder).map(({ holder, amount }) => ({ holder, amount: Number(amount || 0) })) }),
      }).unwrap();
      toast.success("সেটিং সেভ হয়েছে");
    } catch (err) {
      toast.error(getErrorMessage(err, "সেভ হয়নি।"));
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <form data-samity-settings onSubmit={handleSave} noValidate className="flex flex-col gap-4">
          <fieldset disabled={!canEdit} className="flex flex-col gap-4">
            <FormSection title="সমিতি">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input id="setName" label="সমিতির নাম" value={values.name} onChange={change("name")} className="sm:col-span-2" />
                <Input id="setMarket" label="মার্কেটের নাম" value={values.marketName} onChange={change("marketName")} />
                <Input id="setArea" label="এলাকা" value={values.area} onChange={change("area")} />
                <Input id="setCity" label="জেলা" value={values.city} onChange={change("city")} />
                <Input id="setAddress" label="ঠিকানা" value={values.address} onChange={change("address")} />
                <Input id="setFloors" type="number" inputMode="numeric" min="1" label="কত তলা" value={values.totalFloors} onChange={change("totalFloors")} />
                <Input id="setBlocks" label="ব্লক" placeholder="A, B" value={values.blocks} onChange={change("blocks")} />
              </div>
            </FormSection>

            <FormSection title="হিসাব">
              <Select id="setCloseDay" label="মাসের হিসাব বন্ধ করি" options={CLOSE_DAY_OPTIONS} value={values.closeDay} onChange={change("closeDay")} className="sm:max-w-sm" />
              <p className="text-xs text-muted">এই দিনে যাঁদের &quot;মাস বন্ধ করা&quot; অনুমতি আছে তাঁরা মনে করানো পাবেন; বন্ধ না হলে প্রতি সপ্তাহে। নিজে থেকে কিছু বন্ধ হয় না।</p>
            </FormSection>

            <FormSection title={`শুরুর নগদ (${monthName(samity.startMonth)})`}>
              {samity.hasClosedMonth ? (
                <p data-opening-locked className="text-sm text-muted">
                  কোনো মাসের হিসাব বন্ধ হয়েছে, তাই শুরুর তহবিল আর বদলায় না: হাতে নগদ {formatMoney(samity.openingCash.reduce((sum, { amount }) => sum + amount, 0))}
                  {samity.accounts.length > 0 ? `, account এ ${formatMoney(samity.accounts.reduce((sum, { opening }) => sum + opening, 0))}` : ""}।
                </p>
              ) : (
                <>
                  {cash.map((row, index) => (
                    <div key={index} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2">
                      <Select id={`cashHolder-${index}`} label="কার হাতে" placeholder="বাছুন" options={activeMembers.map(({ user, name }) => ({ value: user, label: name }))} value={row.holder} onChange={(e) => setCash((prev) => prev.map((item, i) => (i === index ? { ...item, holder: e.target.value } : item)))} />
                      <Input id={`cashAmount-${index}`} type="number" inputMode="numeric" min="0" label="নগদ (৳)" value={row.amount} onChange={(e) => setCash((prev) => prev.map((item, i) => (i === index ? { ...item, amount: e.target.value } : item)))} />
                      <button type="button" aria-label={`Remove cash row ${index + 1}`} onClick={() => setCash((prev) => prev.filter((_, i) => i !== index))} className="flex h-11 w-11 items-center justify-center rounded-lg text-muted hover:text-danger">
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                  <Button variant="outline" size="sm" className="w-fit" onClick={() => setCash((prev) => [...prev, { holder: "", amount: "" }])}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    আরেকজনের হাতে নগদ
                  </Button>
                  <p className="text-xs text-muted">ব্যাংক বা bKash এ শুরুতে কত ছিল, সেটা নিচের account এ লিখুন।</p>
                </>
              )}
            </FormSection>
          </fieldset>

          {canEdit ? (
            <Button type="submit" isLoading={isLoading} className="w-full sm:w-fit sm:self-end">
              Save
            </Button>
          ) : (
            <p className="text-xs text-muted">সেটিং বদলাতে &quot;সমিতির সেটিং&quot; অনুমতি লাগে।</p>
          )}
        </form>
      </Card>
      <Accounts samity={samity} canEdit={canEdit} />
    </div>
  );
};

const SamitySettingsPage = () => <SamityShell title="সেটিং">{(samity, can) => <Settings samity={samity} can={can} />}</SamityShell>;

export default SamitySettingsPage;
