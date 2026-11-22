"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import FormSection from "@/components/ui/FormSection";
import Input from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import Select from "@/components/ui/Select";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { floorText } from "@/lib/samityOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useCreateSamityShopMutation, useCreateSamityShopsMutation, useUpdateSamityShopMutation } from "@/redux/features/samity/samityApi";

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
            <Input id="ownerNameS" label="মালিকের নাম" value={values.ownerName} onChange={change("ownerName")} />
            <Input id="ownerPhoneS" type="tel" inputMode="tel" label="মালিকের মোবাইল" placeholder="01XXXXXXXXX" value={values.ownerPhone} onChange={change("ownerPhone")} />
            <Input id="occupantName" label="যিনি চালান (ঐচ্ছিক)" placeholder="মালিক নিজে চালালে খালি রাখুন" value={values.occupantName} onChange={change("occupantName")} />
            <Input id="occupantPhone" type="tel" inputMode="tel" label="তাঁর মোবাইল" value={values.occupantPhone} onChange={change("occupantPhone")} />
          </div>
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
