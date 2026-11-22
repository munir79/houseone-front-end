"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AccountRows } from "@/components/samity/FundModals";
import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import FormSection from "@/components/ui/FormSection";
import Input from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import Select from "@/components/ui/Select";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { rememberWorld, samityPath } from "@/lib/navigation";
import { monthName, thisMonth } from "@/lib/samityOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useCreateSamityMutation } from "@/redux/features/samity/samityApi";

const ROLE_CHOICES = ["সভাপতি", "সাধারণ সম্পাদক", "কোষাধ্যক্ষ", "সহ-সভাপতি", "কমিটির সদস্য"];
const MANAGER_ROLES = ["সভাপতি", "সাধারণ সম্পাদক"];

// গত ১২ মাস — খাতা কবে থেকে শুরু
const startChoices = () => {
  const list = [];
  let month = thisMonth();
  for (let i = 0; i < 12; i += 1) {
    list.push({ value: month, label: monthName(month) });
    const [year, number] = month.split("-").map(Number);
    month = number === 1 ? `${year - 1}-12` : `${year}-${String(number - 1).padStart(2, "0")}`;
  }
  return list;
};

export const CLOSE_DAY_OPTIONS = [{ value: "0", label: "মাস শেষ হলেই" }, ...Array.from({ length: 28 }, (_, index) => ({ value: String(index + 1), label: `পরের মাসের ${toBanglaNumber(index + 1)} তারিখে` }))];

// সমিতি খোলা — নাম, মার্কেট, হিসাব শুরুর মাস, শুরুর তহবিল, আর নিজের পদ
const CreateSamityModal = ({ onClose }) => {
  const router = useRouter();
  const [values, setValues] = useState({ name: "", marketName: "", area: "", city: "", totalFloors: "3", basementFloors: "0", blocks: "", startMonth: thisMonth(), closeDay: "0", openingCash: "" });
  const [myRoles, setMyRoles] = useState(["সাধারণ সম্পাদক"]);
  const [accounts, setAccounts] = useState([]);
  const [errors, setErrors] = useState({});
  const [createSamity, { isLoading }] = useCreateSamityMutation();

  const change = (field) => (e) => {
    setValues((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors(({ [field]: removed, ...rest }) => rest);
  };
  const toggleRole = (role) => setMyRoles((prev) => (prev.includes(role) ? prev.filter((item) => item !== role) : [...prev, role]));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!values.name.trim()) next.name = "সমিতির নাম লিখুন";
    if (!values.marketName.trim()) next.marketName = "মার্কেটের নাম লিখুন";
    if (!myRoles.some((role) => MANAGER_ROLES.includes(role))) next.roles = "সভাপতি বা সাধারণ সম্পাদক থাকতে হবে, যাতে কমিটি পরিচালনা করতে পারেন";
    if (accounts.some(({ name }) => !name.trim())) next.accounts = "প্রতিটা account এর নাম লিখুন, বা খালি ঘর মুছে দিন";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    try {
      const { data } = await createSamity({
        ...values,
        totalFloors: Number(values.totalFloors) || 1,
        basementFloors: Number(values.basementFloors) || 0,
        closeDay: Number(values.closeDay),
        openingCash: Number(values.openingCash || 0),
        accounts: accounts.map((row) => ({ ...row, opening: Number(row.opening || 0) })),
        myRoles,
      }).unwrap();
      toast.success("সমিতি খোলা হয়েছে");
      rememberWorld("samity");
      router.push(samityPath(data._id));
    } catch (err) {
      toast.error(getErrorMessage(err, "সমিতি খোলা যায়নি। আবার চেষ্টা করুন।"));
    }
  };

  return (
    <Modal title="নতুন সমিতি" onClose={onClose} size="lg">
      <form data-create-samity onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <FormSection title="সমিতি ও মার্কেট">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input id="samityName" label="সমিতির নাম" placeholder="রূপায়ন মার্কেট দোকান মালিক সমিতি" value={values.name} onChange={change("name")} error={errors.name} className="sm:col-span-2" />
            <Input id="samityMarket" label="মার্কেটের নাম" placeholder="রূপায়ন মার্কেট" value={values.marketName} onChange={change("marketName")} error={errors.marketName} />
            <Input id="samityArea" label="এলাকা" placeholder="ফার্মগেট" value={values.area} onChange={change("area")} />
            <Input id="samityCity" label="জেলা" placeholder="ঢাকা" value={values.city} onChange={change("city")} />
            <Input id="samityFloors" type="number" inputMode="numeric" min="1" max="100" label="কত তলা" value={values.totalFloors} onChange={change("totalFloors")} />
            <Input id="samityBasement" type="number" inputMode="numeric" min="0" max="5" label="বেসমেন্ট (মাটির নিচের তলা)" value={values.basementFloors} onChange={change("basementFloors")} />
            <Input id="samityBlocks" label="ব্লক (ঐচ্ছিক)" placeholder="যেমন: A, B" value={values.blocks} onChange={change("blocks")} />
          </div>
        </FormSection>

        <FormSection title="হিসাব">
          <div className="grid gap-4 sm:grid-cols-2">
            <Select id="samityStart" label="হিসাব শুরুর মাস" options={startChoices()} value={values.startMonth} onChange={change("startMonth")} />
            <Select id="samityCloseDay" label="মাসের হিসাব বন্ধ করি" options={CLOSE_DAY_OPTIONS} value={values.closeDay} onChange={change("closeDay")} />
            <Input id="samityCash" type="number" inputMode="numeric" min="0" label="এখন আপনার হাতে সমিতির নগদ (৳)" placeholder="0" value={values.openingCash} onChange={change("openingCash")} />
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-sm font-medium">সমিতির ব্যাংক বা মোবাইল ব্যাংকিং (ঐচ্ছিক)</p>
            <p className="text-xs text-muted">যতগুলো আছে যোগ করুন — যেমন সোনালী ব্যাংক (চলতি), bKash। না থাকলে শুধু হাতের নগদের হিসাব চলবে; পরে সেটিং থেকে যোগ করা যায়।</p>
          </div>
          <AccountRows rows={accounts} onChange={setAccounts} />
          {errors.accounts && <p className="text-sm text-danger">{errors.accounts}</p>}
          <p className="text-xs text-muted">অন্য কারও হাতে নগদ থাকলে তিনি যোগ দেওয়ার পরে সেটিং থেকে লিখবেন। কোনো মাস বন্ধ হওয়ার আগ পর্যন্ত শুরুর তহবিল বদলানো যায়।</p>
        </FormSection>

        <FormSection title="আপনার পদ">
          <div data-my-roles className="grid gap-x-4 sm:grid-cols-2">
            {ROLE_CHOICES.map((role) => (
              <Checkbox key={role} id={`myRole-${role}`} label={role} checked={myRoles.includes(role)} onChange={() => toggleRole(role)} />
            ))}
          </div>
          {errors.roles && <p className="text-sm text-danger">{errors.roles}</p>}
          <p className="text-xs text-muted">এই পাঁচটা পদ শুরুতে বানানো থাকবে। পরে কমিটির পাতা থেকে বদলানো, মোছা বা নতুন বানানো যাবে।</p>
        </FormSection>

        <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isLoading}>
            সমিতি খুলুন
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default CreateSamityModal;
