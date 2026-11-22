"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { LateNotice, useClosedMonths } from "@/components/samity/MoneyModals";
import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import Input from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import Select from "@/components/ui/Select";
import Skeleton from "@/components/ui/Skeleton";
import { formatMoney } from "@/lib/formatMoney";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { ACCOUNT_KINDS, monthName, monthsSince, placeLabel, placeOptions, thisMonth, todayInput } from "@/lib/samityOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useCreateSamityAccountMutation, useCreateSamityLevyMutation, useGetSamityOverviewQuery, useGetSamityShopsQuery, useMoveSamityMoneyMutation, useUpdateSamityAccountMutation } from "@/redux/features/samity/samityApi";

// ============================================================
// account এর ঘরগুলো — সমিতি খোলার সময় কয়েকটা একসাথে
// ============================================================
export const emptyAccountRow = () => ({ name: "", kind: "Bank", number: "", opening: "" });

export const AccountRows = ({ rows, onChange }) => {
  const update = (index, field) => (e) => onChange(rows.map((row, i) => (i === index ? { ...row, [field]: e.target.value } : row)));
  return (
    <div data-account-rows className="flex flex-col gap-3">
      {rows.map((row, index) => (
        <div key={index} className="grid grid-cols-2 items-end gap-2 rounded-xl border border-border p-3 sm:grid-cols-[1.4fr_1fr_1fr_auto]">
          <Input id={`accountName-${index}`} label="নাম" placeholder="সোনালী ব্যাংক / bKash" value={row.name} onChange={update(index, "name")} className="col-span-2 sm:col-span-1" />
          <Select id={`accountKind-${index}`} label="ধরন" options={ACCOUNT_KINDS} value={row.kind} onChange={update(index, "kind")} />
          <Input id={`accountOpening-${index}`} type="number" inputMode="numeric" min="0" label="এখন আছে (৳)" placeholder="0" value={row.opening} onChange={update(index, "opening")} />
          <button type="button" aria-label={`Remove account ${index + 1}`} onClick={() => onChange(rows.filter((_, i) => i !== index))} className="col-span-2 flex h-11 items-center justify-center rounded-lg text-muted hover:text-danger sm:col-span-1 sm:w-11">
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ))}
      <Button variant="outline" size="sm" className="w-fit" onClick={() => onChange([...rows, emptyAccountRow()])}>
        <Plus className="h-4 w-4" aria-hidden="true" />
        ব্যাংক বা bKash account যোগ
      </Button>
    </div>
  );
};

// ============================================================
// একটা account যোগ বা বদল — কোনো মাস বন্ধ হলে শুরুর টাকা আর বদলায় না
// ============================================================
export const AccountModal = ({ samity, account = null, onClose }) => {
  const isNew = !account;
  const openingLocked = samity.hasClosedMonth;
  const [values, setValues] = useState({ name: account?.name ?? "", kind: account?.kind ?? "Bank", number: account?.number ?? "", opening: String(account?.opening ?? "") });
  const [createAccount, { isLoading: isCreating }] = useCreateSamityAccountMutation();
  const [updateAccount, { isLoading: isUpdating }] = useUpdateSamityAccountMutation();
  const change = (field) => (e) => setValues((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!values.name.trim()) return toast.error("account এর নাম লিখুন");
    const body = { name: values.name, kind: values.kind, number: values.number, ...(openingLocked ? {} : { opening: Number(values.opening || 0) }) };
    try {
      if (isNew) await createAccount({ id: samity._id, ...body }).unwrap();
      else await updateAccount({ id: samity._id, accountId: account._id, ...body }).unwrap();
      toast.success(isNew ? "account যোগ হয়েছে" : "account বদলেছে");
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err, "সেভ হয়নি।"));
    }
  };

  return (
    <Modal title={isNew ? "নতুন account" : `${account.name} বদলান`} onClose={onClose}>
      <form data-account-form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input id="accountName" label="নাম" placeholder="যেমন: সোনালী ব্যাংক (চলতি)" value={values.name} onChange={change("name")} className="sm:col-span-2" />
          <Select id="accountKind" label="ধরন" options={ACCOUNT_KINDS} value={values.kind} onChange={change("kind")} />
          <Input id="accountNumber" label="account বা মোবাইল নম্বর (ঐচ্ছিক)" value={values.number} onChange={change("number")} />
          {!openingLocked && <Input id="accountOpening" type="number" inputMode="numeric" min="0" label={`${monthName(samity.startMonth)} এ হিসাব শুরুর দিন ছিল (৳)`} placeholder="0" value={values.opening} onChange={change("opening")} className="sm:col-span-2" />}
        </div>
        {openingLocked && <p className="text-xs text-muted">কোনো মাসের হিসাব বন্ধ হয়েছে, তাই শুরুর টাকা আর বদলায় না। {isNew ? "নতুন account ০ থেকে শুরু হবে — টাকা আনতে \"টাকা সরান\" ব্যবহার করুন।" : ""}</p>}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isCreating || isUpdating}>
            Save
          </Button>
        </div>
      </form>
    </Modal>
  );
};

// ============================================================
// টাকা সরানো — ব্যাংকে জমা, তোলা, হাত বদল, account বদল; তহবিল একই থাকে
// এখন কোথায় কত — Overview থেকে; "এখন আছে" দেখাতে আর বাদ পড়া মানুষের হাত থেকে আনতে
// ============================================================
export const TransferModal = ({ samity, can, preset = {}, onClose }) => {
  const closed = useClosedMonths(samity._id);
  const { data: overview } = useGetSamityOverviewQuery(samity._id);
  const places = overview?.data?.places ?? [];
  const current = placeOptions(samity);
  // বাদ পড়া মানুষের হাতে টাকা থাকলে সেখান থেকে আনা যায়, দেওয়া যায় না
  const former = places.filter(({ type, isActive, amount }) => type === "Hand" && !isActive && amount > 0).map((place) => ({ value: place.key, label: `${placeLabel(place)} (কমিটিতে নেই)` }));
  const fromOptions = [...current, ...former];
  const [values, setValues] = useState({ from: preset.from ?? fromOptions[0]?.value ?? "", to: preset.to ?? current.find(({ value }) => value !== (preset.from ?? fromOptions[0]?.value))?.value ?? "", amount: "", movedAt: todayInput(), trxId: "", note: "" });
  const [reason, setReason] = useState("");
  const [move, { isLoading }] = useMoveSamityMoneyMutation();

  const change = (field) => (e) => setValues((prev) => ({ ...prev, [field]: e.target.value }));
  const month = values.movedAt.slice(0, 7);
  const isLate = closed.has(month);
  const blocked = isLate && !can("lateEntry");
  const available = places.find(({ key }) => key === values.from)?.amount;
  const touchesAccount = values.from.startsWith("a:") || values.to.startsWith("a:");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (values.from === values.to) return toast.error("কোথা থেকে আর কোথায় — আলাদা বাছুন");
    if (!Number(values.amount)) return toast.error("টাকার অঙ্ক লিখুন");
    if (available !== undefined && Number(values.amount) > available) return toast.error(`এখন আছে ${formatMoney(Math.max(0, available))}, এর বেশি সরানো যায় না`);
    if (isLate && !reason.trim()) return toast.error("বন্ধ মাসে লিখতে কারণ লিখুন");
    try {
      await move({ id: samity._id, from: values.from, to: values.to, amount: Number(values.amount), movedAt: values.movedAt, note: values.note, ...(touchesAccount ? { trxId: values.trxId } : {}), ...(isLate ? { lateReason: reason } : {}) }).unwrap();
      toast.success("টাকা সরানো হয়েছে");
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err, "টাকা সরানো যায়নি।"));
    }
  };

  return (
    <Modal title="টাকা সরান" onClose={onClose}>
      <form data-transfer-form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <Select id="transferFrom" label="কোথা থেকে" options={fromOptions} value={values.from} onChange={change("from")} />
            {available !== undefined && <p className="mt-1 text-xs text-muted">এখন আছে {formatMoney(available)}</p>}
          </div>
          <Select id="transferTo" label="কোথায়" options={current.filter(({ value }) => value !== values.from)} placeholder="বাছুন" value={values.to} onChange={change("to")} className="col-span-2" />
          <Input id="transferAmount" type="number" inputMode="numeric" min="1" label="টাকা (৳)" value={values.amount} onChange={change("amount")} />
          <Input id="transferDate" type="date" label="কবে" min={`${samity.startMonth}-01`} max={todayInput()} value={values.movedAt} onChange={change("movedAt")} />
          {touchesAccount && <Input id="transferTrx" label="স্লিপ, চেক বা লেনদেন নম্বর (ঐচ্ছিক)" value={values.trxId} onChange={change("trxId")} className="col-span-2" />}
          <Input id="transferNote" label="নোট (ঐচ্ছিক)" value={values.note} onChange={change("note")} className="col-span-2" />
        </div>
        {isLate && <LateNotice month={month} canLate={can("lateEntry")} reason={reason} onReason={setReason} />}
        <p className="text-xs text-muted">টাকা সরালে মোট তহবিল একই থাকে — শুধু কোথায় আছে সেটা বদলায়।</p>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isLoading} disabled={blocked || !values.to}>
            টাকা সরান
          </Button>
        </div>
      </form>
    </Modal>
  );
};

// ============================================================
// বিশেষ চাঁদা — নাম, প্রতি দোকানে কত, কোন মাসে; সব দোকান বা বাছা দোকান
// ============================================================
export const LevyModal = ({ samity, onClose }) => {
  const closed = useClosedMonths(samity._id);
  const { data, isLoading: isShopsLoading } = useGetSamityShopsQuery(samity._id);
  const shops = data?.data ?? [];
  const [values, setValues] = useState({ name: "", amount: "", month: thisMonth(), note: "" });
  const [scope, setScope] = useState("all");
  const [picked, setPicked] = useState([]);
  const [createLevy, { isLoading }] = useCreateSamityLevyMutation();
  const change = (field) => (e) => setValues((prev) => ({ ...prev, [field]: e.target.value }));
  const count = scope === "all" ? shops.length : picked.length;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!values.name.trim()) return toast.error("চাঁদার নাম লিখুন");
    if (!Number(values.amount)) return toast.error("প্রতি দোকানে কত লিখুন");
    if (count === 0) return toast.error("অন্তত একটা দোকান বাছুন");
    try {
      await createLevy({ id: samity._id, name: values.name, amount: Number(values.amount), month: values.month, note: values.note, ...(scope === "pick" ? { shopIds: picked } : {}) }).unwrap();
      toast.success(`${toBanglaNumber(count)}টি দোকানে বিশেষ চাঁদার বিল হয়েছে`);
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err, "বিশেষ চাঁদা হয়নি।"));
    }
  };

  return (
    <Modal title="বিশেষ চাঁদা" onClose={onClose}>
      <form data-levy-form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4">
          <Input id="levyName" label="কিসের চাঁদা" placeholder="যেমন: ঈদ বোনাস, ছাদ মেরামত" value={values.name} onChange={change("name")} className="col-span-2" />
          <Input id="levyAmount" type="number" inputMode="numeric" min="1" label="প্রতি দোকানে (৳)" value={values.amount} onChange={change("amount")} />
          <Select id="levyMonth" label="কোন মাসের" options={monthsSince(samity.startMonth).map((value) => ({ value, label: `${monthName(value)}${closed.has(value) ? " (বন্ধ)" : ""}` }))} value={values.month} onChange={change("month")} />
          <Select
            id="levyScope"
            label="কোন দোকান"
            options={[
              { value: "all", label: `সব দোকান (${toBanglaNumber(shops.length)}টি)` },
              { value: "pick", label: "দোকান বেছে নিই" },
            ]}
            value={scope}
            onChange={(e) => setScope(e.target.value)}
            className="col-span-2"
          />
        </div>
        {scope === "pick" &&
          (isShopsLoading ? (
            <Skeleton className="h-24 w-full rounded-xl" />
          ) : (
            <div data-levy-shops className="grid max-h-56 grid-cols-2 gap-x-3 overflow-y-auto rounded-xl border border-border px-3 sm:grid-cols-3">
              {shops.map((shop) => (
                <Checkbox key={shop._id} id={`levyShop-${shop.name}`} label={shop.name} checked={picked.includes(shop._id)} onChange={() => setPicked((prev) => (prev.includes(shop._id) ? prev.filter((id) => id !== shop._id) : [...prev, shop._id]))} />
              ))}
            </div>
          ))}
        <Input id="levyNote" label="নোট (ঐচ্ছিক)" value={values.note} onChange={change("note")} />
        {count > 0 && Number(values.amount) > 0 && (
          <p className="rounded-xl bg-background px-3 py-2 text-sm">
            {toBanglaNumber(count)}টি দোকান × {formatMoney(Number(values.amount))} = <span className="font-semibold">{formatMoney(count * Number(values.amount))}</span>
          </p>
        )}
        {closed.has(values.month) && <p className="text-xs text-warning-foreground">{monthName(values.month)} এর হিসাব বন্ধ — বন্ধ মাসে লেখার অনুমতি লাগবে।</p>}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isLoading}>
            বিল করুন
          </Button>
        </div>
      </form>
    </Modal>
  );
};
