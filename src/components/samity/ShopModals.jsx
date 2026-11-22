"use client";

import { useState } from "react";
import { History, Plus, Trash2, UserMinus, UserPlus } from "lucide-react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import FormSection from "@/components/ui/FormSection";
import Input from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import Select from "@/components/ui/Select";
import Skeleton from "@/components/ui/Skeleton";
import { formatMoney } from "@/lib/formatMoney";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { PAYMENT_METHODS } from "@/lib/paymentOptions";
import { billTitle, floorText, shopLabel, todayInput } from "@/lib/samityOptions";
import { formatDate } from "@/lib/tenancyOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import {
  useAddSamityShopPersonMutation,
  useCreateSamityShopMutation,
  useCreateSamityShopsMutation,
  useGetSamityShopQuery,
  useRemoveSamityShopPersonMutation,
  useUpdateSamityShopMutation,
} from "@/redux/features/samity/samityApi";

export const floorOptionsOf = (samity) =>
  Array.from({ length: samity.totalFloors + samity.basementFloors }, (_, index) => index - samity.basementFloors).map((floor) => ({ value: String(floor), label: floorText(floor) }));

const blockOptionsOf = (samity) => [{ value: "", label: "ব্লক নেই" }, ...samity.blocks.map((block) => ({ value: block, label: `ব্লক ${block}` }))];

const PAYER_OPTIONS = [
  { value: "Owner", label: "মালিক দেবেন" },
  { value: "Occupant", label: "যিনি চালান তিনি দেবেন" },
];

// একটা দোকান — যোগ বা বদল; পুরনো বাকি শুধু যতক্ষণ তা থেকে টাকা নেওয়া হয়নি
export const ShopFormModal = ({ samity, shop = null, onClose }) => {
  const [values, setValues] = useState({
    name: shop?.name ?? "",
    businessName: shop?.businessName ?? "",
    floor: String(shop?.floor ?? 0),
    block: shop?.block ?? "",
    ownerName: shop?.ownerName ?? "",
    ownerPhone: shop?.ownerPhone ?? "",
    occupantName: shop?.occupantName ?? "",
    occupantPhone: shop?.occupantPhone ?? "",
    payer: shop?.payer ?? "Owner",
    monthlyFee: shop ? String(shop.monthlyFee) : "",
    openingDue: "",
  });
  const [error, setError] = useState("");
  const [createShop, { isLoading: isCreating }] = useCreateSamityShopMutation();
  const [updateShop, { isLoading: isUpdating }] = useUpdateSamityShopMutation();

  const change = (field) => (e) => setValues((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!values.name.trim()) return setError("দোকান নম্বর লিখুন");
    const body = { ...values, floor: Number(values.floor), monthlyFee: Number(values.monthlyFee || 0) };
    if (!shop || values.openingDue !== "") body.openingDue = Number(values.openingDue || 0);
    else delete body.openingDue;
    try {
      if (shop) await updateShop({ id: samity._id, shopId: shop._id, ...body }).unwrap();
      else await createShop({ id: samity._id, ...body }).unwrap();
      toast.success(shop ? "দোকানের তথ্য সেভ হয়েছে" : "দোকান যোগ হয়েছে");
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err, "সেভ হয়নি। আবার চেষ্টা করুন।"));
    }
  };

  return (
    <Modal title={shop ? `${shop.name} দোকান` : "দোকান যোগ"} onClose={onClose} size="lg">
      <form data-shop-form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <FormSection title="দোকান">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <Input id="shopName" label="দোকান নম্বর" placeholder="G-12" value={values.name} onChange={(e) => {
                setError("");
                change("name")(e);
              }} error={error} className="col-span-2 sm:col-span-1" />
            <Input id="shopBusinessName" label="দোকানের নাম (ঐচ্ছিক)" placeholder="রহিম টেলার্স" value={values.businessName} onChange={change("businessName")} className="col-span-2" />
            <Select id="shopFloor" label="তলা" options={floorOptionsOf(samity)} value={values.floor} onChange={change("floor")} />
            {samity.blocks.length > 0 && <Select id="shopBlockSelect" label="ব্লক" options={blockOptionsOf(samity)} value={values.block} onChange={change("block")} />}
          </div>
        </FormSection>

        <FormSection title="মালিক ও যিনি চালান">
          <div className="grid gap-4 sm:grid-cols-2">
            {shop?.ownerVacant ? (
              <p className="rounded-xl border border-warning/40 bg-warning-soft px-3 py-2 text-sm text-warning-foreground sm:col-span-2">মালিক নেই — নতুন মালিক &quot;হাতবদল&quot; থেকে যোগ করুন।</p>
            ) : (
              <>
                <Input id="ownerNameS" label="মালিকের নাম" value={values.ownerName} onChange={change("ownerName")} />
                <Input id="ownerPhoneS" type="tel" inputMode="tel" label="মালিকের মোবাইল" placeholder="01XXXXXXXXX" value={values.ownerPhone} onChange={change("ownerPhone")} />
              </>
            )}
            <Input id="occupantName" label="যিনি চালান (ঐচ্ছিক)" placeholder="মালিক নিজে চালালে খালি রাখুন" value={values.occupantName} onChange={change("occupantName")} />
            <Input id="occupantPhone" type="tel" inputMode="tel" label="তাঁর মোবাইল" value={values.occupantPhone} onChange={change("occupantPhone")} />
          </div>
          {shop && <p className="text-xs text-muted">এখানে শুধু নাম বা মোবাইলের ভুল ঠিক করুন। মালিক বা যিনি চালান বদলালে &quot;হাতবদল&quot; ব্যবহার করুন — তাতে আগের জনের বাকি আর ইতিহাস ঠিক থাকে।</p>}
        </FormSection>

        <FormSection title="চাঁদা">
          <div className="grid gap-4 sm:grid-cols-3">
            <Select id="shopPayer" label="চাঁদা কে দেবেন" options={PAYER_OPTIONS} value={values.payer} onChange={change("payer")} />
            <Input id="shopFee" type="number" inputMode="numeric" min="0" label="মাসিক চাঁদা (৳)" placeholder="1000" value={values.monthlyFee} onChange={change("monthlyFee")} />
            <Input id="shopOpeningDue" type="number" inputMode="numeric" min="0" label={shop ? "পুরনো বাকি বদলাতে (৳)" : "আগের বাকি (৳, ঐচ্ছিক)"} placeholder={shop ? "না বদলালে খালি" : "0"} value={values.openingDue} onChange={change("openingDue")} />
          </div>
          <p className="text-xs text-muted">আগের বাকি — সমিতির হিসাব শুরুর আগে থেকে এই দোকানের যত বাকি ছিল। চাঁদা ০ হলে মাসের বিল হয় না।</p>
        </FormSection>

        <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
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

const ROLE_TEXT = { Owner: "মালিক", Occupant: "যিনি চালান" };

// সরানো — কবে থেকে নেই; তাঁর সময়ের বাকি তাঁর নামে থাকে, অথবা এখনই সব নেওয়া
const RemoveForm = ({ samity, can, shop, role, onDone, onBack }) => {
  const person = role === "Owner" ? { name: shop.ownerName, phone: shop.ownerPhone } : { name: shop.occupantName, phone: shop.occupantPhone };
  const currentPayer = shop.payer === "Occupant" && shop.occupantName ? shop.occupantName : shop.ownerName;
  // তাঁর নামের বাকি — বিলে নাম না থাকলে এখন যিনি দেন
  const dues = shop.bills.filter((bill) => bill.status !== "Paid" && (bill.payerName || currentPayer) === person.name);
  const due = dues.reduce((sum, { amount, paid }) => sum + amount - paid, 0);
  const accounts = samity.accounts.filter(({ isArchived }) => !isArchived);
  const [values, setValues] = useState({ leftAt: todayInput(), collect: "keep", method: "Cash", toAccount: "", trxId: "" });
  const [removePerson, { isLoading }] = useRemoveSamityShopPersonMutation();
  const change = (field) => (e) => setValues((prev) => ({ ...prev, [field]: e.target.value }));
  const collectNow = values.collect === "now" && due > 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await removePerson({
        id: samity._id,
        shopId: shop._id,
        role,
        leftAt: values.leftAt,
        ...(collectNow ? { collectDues: true, method: values.method, toAccount: values.toAccount || undefined, trxId: values.trxId } : {}),
      }).unwrap();
      toast.success(data.receipts.length ? `${person.name || ROLE_TEXT[role]} কে সরানো হয়েছে · ${toBanglaNumber(data.receipts.length)}টি রসিদ` : `${person.name || ROLE_TEXT[role]} কে সরানো হয়েছে`);
      onDone();
    } catch (err) {
      toast.error(getErrorMessage(err, "সরানো যায়নি।"));
    }
  };

  return (
    <form data-remove-person onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <p className="text-sm">
        {ROLE_TEXT[role]} <span className="font-semibold">{person.name || "(নাম নেই)"}</span> কে সরাচ্ছেন। তিনি দোকানের ইতিহাসে থাকবেন, কিছু মুছবে না।
      </p>
      <Input id="leftAt" type="date" label="কবে থেকে আর নেই" min={`${samity.startMonth}-01`} max={todayInput()} value={values.leftAt} onChange={change("leftAt")} />
      {due > 0 ? (
        <div data-person-dues className="flex flex-col gap-3 rounded-xl border border-border p-3">
          <p className="text-sm">
            তাঁর সময়ের বাকি <span className="font-semibold text-danger">{formatMoney(due)}</span> · {dues.map(billTitle).join(", ")}
          </p>
          <Select
            id="duesChoice"
            label="বাকির কী হবে"
            options={[{ value: "keep", label: "তাঁর নামেই বাকি থাকুক" }, ...(can("collect") ? [{ value: "now", label: "এখনই সব বাকি নিন (রসিদ হবে)" }] : [])]}
            value={values.collect}
            onChange={change("collect")}
          />
          {collectNow && (
            <div className="grid gap-3 sm:grid-cols-2">
              <Select id="duesMethod" label="কীভাবে" options={PAYMENT_METHODS} value={values.method} onChange={change("method")} />
              {accounts.length > 0 && <Select id="duesTo" label="টাকা কোথায় গেল" options={[{ value: "", label: "আমার হাতে" }, ...accounts.map(({ _id, name }) => ({ value: _id, label: `সরাসরি ${name} এ` }))]} value={values.toAccount} onChange={change("toAccount")} />}
              {values.toAccount && <Input id="duesTrx" label="লেনদেন নম্বর (ঐচ্ছিক)" value={values.trxId} onChange={change("trxId")} className="sm:col-span-2" />}
            </div>
          )}
          {values.collect === "keep" && <p className="text-xs text-muted">বাকি নতুন জনের ঘাড়ে যাবে না — বাকির তালিকায় &quot;আগের: {person.name}&quot; লেখা থাকবে।</p>}
        </div>
      ) : (
        <p className="text-sm text-muted">তাঁর নামে কোনো বাকি নেই।</p>
      )}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onBack}>
          পেছনে
        </Button>
        <Button type="submit" variant="danger" isLoading={isLoading}>
          {ROLE_TEXT[role]} সরান
        </Button>
      </div>
    </form>
  );
};

// নতুন যোগ — নাম, মোবাইল, কবে থেকে, দোকানের নাম; যিনি চালান হলে চাঁদা কে দেবেন
const AddForm = ({ samity, shop, role, onDone, onBack }) => {
  const [values, setValues] = useState({ name: "", phone: "", since: todayInput(), businessName: shop.businessName ?? "", payer: "Occupant" });
  const [addPerson, { isLoading }] = useAddSamityShopPersonMutation();
  const change = (field) => (e) => setValues((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!values.name.trim()) return toast.error("নাম লিখুন");
    try {
      await addPerson({ id: samity._id, shopId: shop._id, role, name: values.name, phone: values.phone, since: values.since, businessName: values.businessName, ...(role === "Occupant" ? { payer: values.payer } : {}) }).unwrap();
      toast.success(`নতুন ${ROLE_TEXT[role]} যোগ হয়েছে`);
      onDone();
    } catch (err) {
      toast.error(getErrorMessage(err, "যোগ হয়নি।"));
    }
  };

  return (
    <form data-add-person onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input id="personName" label={`নতুন ${ROLE_TEXT[role]} এর নাম`} value={values.name} onChange={change("name")} />
        <Input id="personPhone" type="tel" inputMode="tel" label="মোবাইল" placeholder="01XXXXXXXXX" value={values.phone} onChange={change("phone")} />
        <Input id="personSince" type="date" label="কবে থেকে" min={`${samity.startMonth}-01`} max={todayInput()} value={values.since} onChange={change("since")} />
        <Input id="personBusiness" label="দোকানের নাম (ঐচ্ছিক)" placeholder="রহিম ফ্যাশন" value={values.businessName} onChange={change("businessName")} />
        {role === "Occupant" && (
          <Select
            id="personPayer"
            label="চাঁদা কে দেবেন"
            options={[
              { value: "Occupant", label: "যিনি চালান তিনি" },
              { value: "Owner", label: "মালিক" },
            ]}
            value={values.payer}
            onChange={change("payer")}
            className="sm:col-span-2"
          />
        )}
      </div>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onBack}>
          পেছনে
        </Button>
        <Button type="submit" isLoading={isLoading}>
          যোগ করুন
        </Button>
      </div>
    </form>
  );
};

// একজনের সারি — নাম, মোবাইল, কবে থেকে; সরান বা যোগ
const PersonRow = ({ title, name, phone, since, emptyText, warn, canEdit, onRemove, onAdd, addLabel }) => (
  <div data-person-row={title} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3">
    <span className="min-w-0 text-sm">
      <span className="block text-xs text-muted">{title}</span>
      {name ? (
        <>
          <span className="block font-semibold wrap-break-word">{name}</span>
          <span className="block text-xs text-muted">
            {phone || "মোবাইল নেই"}
            {since ? ` · ${formatDate(since)} থেকে` : ""}
          </span>
        </>
      ) : (
        <span className={warn ? "block font-semibold text-warning-foreground" : "block text-muted"}>{emptyText}</span>
      )}
    </span>
    {canEdit &&
      (onRemove ? (
        <Button size="sm" variant="outline" onClick={onRemove}>
          <UserMinus className="h-4 w-4" aria-hidden="true" />
          সরান
        </Button>
      ) : (
        <Button size="sm" onClick={onAdd}>
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          {addLabel}
        </Button>
      ))}
  </div>
);

// হাতবদল ও ইতিহাস — আগে সরান, তারপর নতুন যোগ; দোকান (নম্বর) একই থাকে
export const ShopPeopleModal = ({ samity, can, shopId, onClose }) => {
  const { data, isLoading } = useGetSamityShopQuery({ id: samity._id, shopId });
  const [step, setStep] = useState(null);
  const shop = data?.data;
  const canEdit = can("shops");
  const back = () => setStep(null);

  return (
    <Modal title={shop ? `${shopLabel(shop.name, shop.businessName)} · হাতবদল` : "হাতবদল"} onClose={onClose} size="lg">
      {isLoading || !shop ? (
        <Skeleton className="h-48 w-full rounded-xl" />
      ) : step?.action === "remove" ? (
        <RemoveForm samity={samity} can={can} shop={shop} role={step.role} onDone={back} onBack={back} />
      ) : step?.action === "add" ? (
        <AddForm samity={samity} shop={shop} role={step.role} onDone={back} onBack={back} />
      ) : (
        <div data-shop-people className="flex flex-col gap-4">
          <PersonRow
            title="মালিক"
            name={shop.ownerVacant ? "" : shop.ownerName}
            phone={shop.ownerPhone}
            since={shop.ownerSince}
            emptyText={shop.ownerVacant ? "মালিক নেই — নতুন মালিক যোগ না হওয়া পর্যন্ত মাসের বিল হবে না" : "মালিকের নাম নেই"}
            warn={shop.ownerVacant}
            canEdit={canEdit}
            onRemove={shop.ownerVacant ? null : () => setStep({ action: "remove", role: "Owner" })}
            onAdd={() => setStep({ action: "add", role: "Owner" })}
            addLabel="নতুন মালিক যোগ"
          />
          {/* নাম ছাড়া মালিক থাকলে (একসাথে যোগ করা দোকান) নাম বসানো যায় */}
          {canEdit && !shop.ownerVacant && !shop.ownerName && (
            <Button size="sm" variant="ghost" className="-mt-2 w-fit" onClick={() => setStep({ action: "add", role: "Owner" })}>
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              মালিকের নাম বসান
            </Button>
          )}
          <PersonRow
            title="যিনি চালান"
            name={shop.occupantName}
            phone={shop.occupantPhone}
            since={shop.occupantSince}
            emptyText="মালিক নিজে চালান"
            canEdit={canEdit}
            onRemove={shop.occupantName ? () => setStep({ action: "remove", role: "Occupant" }) : null}
            onAdd={() => setStep({ action: "add", role: "Occupant" })}
            addLabel="যিনি চালান যোগ"
          />
          <p className="text-xs text-muted">বদলের নিয়ম: আগে এখনকার জনকে সরান, তারপর নতুন জনকে যোগ করুন। পুরনো বাকি আর রসিদ আগের জনের নামেই থাকে।</p>

          <div className="flex flex-col gap-2">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <History className="h-4 w-4 text-muted" aria-hidden="true" />
              ইতিহাস
            </h3>
            {shop.history.length === 0 ? (
              <p className="text-sm text-muted">এখনো কোনো হাতবদল হয়নি।</p>
            ) : (
              <ul data-shop-history className="flex flex-col divide-y divide-border rounded-xl border border-border">
                {[...shop.history].reverse().map((item, index) => (
                  <li key={index} className="flex flex-col gap-0.5 px-3 py-2 text-sm">
                    <span className="font-medium wrap-break-word">
                      {ROLE_TEXT[item.role]}: {item.name || "(নাম নেই)"}
                      {item.businessName ? ` · ${item.businessName}` : ""}
                    </span>
                    <span className="text-xs text-muted">
                      {item.from ? formatDate(item.from) : "শুরু"} – {formatDate(item.to)}
                      {item.phone ? ` · ${item.phone}` : ""} · সরিয়েছেন {item.removedByName}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
};

// তলা ধরে একসাথে — নম্বর নিজে বসে (G-01, 1-A01)
export const ShopsBulkModal = ({ samity, onClose }) => {
  const [rows, setRows] = useState([{ floor: "0", block: "", count: "" }]);
  const [monthlyFee, setMonthlyFee] = useState("");
  const [createShops, { isLoading }] = useCreateSamityShopsMutation();

  const setRow = (index, field) => (e) => setRows((prev) => prev.map((row, i) => (i === index ? { ...row, [field]: e.target.value } : row)));
  const total = rows.reduce((sum, { count }) => sum + Number(count || 0), 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rows.some(({ count }) => !Number(count))) return toast.error("প্রতিটা সারিতে কয়টা দোকান লিখুন");
    try {
      const { data } = await createShops({ id: samity._id, monthlyFee: Number(monthlyFee || 0), rows: rows.map((row) => ({ floor: Number(row.floor), block: row.block, count: Number(row.count) })) }).unwrap();
      toast.success(`${toBanglaNumber(data.created)}টি দোকান যোগ হয়েছে`);
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err, "যোগ হয়নি। আবার চেষ্টা করুন।"));
    }
  };

  return (
    <Modal title="একসাথে দোকান যোগ" onClose={onClose} size="lg">
      <form data-shops-bulk onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <p className="text-sm text-muted">তলা আর কয়টা দোকান দিন — নম্বর নিজে বসবে। মালিকের নাম পরে প্রতিটা দোকানে লিখবেন।</p>
        {rows.map((row, index) => (
          <div key={index} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
            <Select id={`bulkFloor-${index}`} label="তলা" options={floorOptionsOf(samity)} value={row.floor} onChange={setRow(index, "floor")} />
            {samity.blocks.length > 0 && <Select id={`bulkBlock-${index}`} label="ব্লক" options={blockOptionsOf(samity)} value={row.block} onChange={setRow(index, "block")} />}
            <Input id={`bulkCount-${index}`} type="number" inputMode="numeric" min="1" max="100" label="কয়টা" value={row.count} onChange={setRow(index, "count")} />
            <button type="button" aria-label={`Remove row ${index + 1}`} disabled={rows.length === 1} onClick={() => setRows((prev) => prev.filter((_, i) => i !== index))} className="flex h-11 w-11 items-center justify-center rounded-lg text-muted hover:text-danger disabled:opacity-30">
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ))}
        <Button variant="outline" size="sm" className="w-fit" onClick={() => setRows((prev) => [...prev, { floor: "0", block: "", count: "" }])}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          আরেক তলা
        </Button>
        <Input id="bulkFee" type="number" inputMode="numeric" min="0" label="প্রতি দোকানের মাসিক চাঁদা (৳)" value={monthlyFee} onChange={(e) => setMonthlyFee(e.target.value)} />
        <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isLoading} disabled={total === 0}>
            {toBanglaNumber(total)}টি দোকান যোগ করুন
          </Button>
        </div>
      </form>
    </Modal>
  );
};
