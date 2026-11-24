"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import { API_BASE_URL } from "@/utils/url";

export const WAITLIST_SERVICES = {
  vehicle: ["ভ্যান", "পিকআপ", "ছোট ট্রাক", "বড় ট্রাক", "কাভার্ড ভ্যান", "মালামাল তোলার লোক"],
  engineer: ["ডেভেলপার / নির্মাণ প্রতিষ্ঠান", "ঠিকাদার", "আর্কিটেক্ট / নকশা", "ইঞ্জিনিয়ার", "Interior design"],
};

const send = async (body) => {
  const response = await fetch(`${API_BASE_URL}public/waitlist`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const result = await response.json().catch(() => null);
  if (!response.ok) throw new Error(result?.message || "পাঠানো যায়নি। আবার চেষ্টা করুন।");
  return result.data;
};

// আগাম নাম লেখানো — provider সেবা দেবেন; searcher শুধু চালু হলে খবর চান
const WaitlistForm = ({ kind, role = "provider" }) => {
  const isProvider = role === "provider";
  const [values, setValues] = useState({ name: "", companyName: "", phone: "", email: "", area: "", note: "" });
  const [services, setServices] = useState([]);
  const [isSending, setIsSending] = useState(false);
  const [done, setDone] = useState(null);
  const change = (field) => (e) => setValues((prev) => ({ ...prev, [field]: e.target.value }));
  const toggle = (item) => setServices((prev) => (prev.includes(item) ? prev.filter((value) => value !== item) : [...prev, item]));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isProvider && !values.name.trim()) return toast.error("নাম লিখুন");
    if (isProvider && !/^01[3-9]\d{8}$/.test(values.phone.replace(/[\s-]/g, ""))) return toast.error("সঠিক মোবাইল নম্বর লিখুন");
    if (!values.email.trim()) return toast.error("ইমেইল লিখুন");
    if (isProvider && !values.area.trim()) return toast.error("কোন এলাকায় কাজ করেন লিখুন");
    if (isProvider && services.length === 0) return toast.error("কী সেবা দেন — বাছুন");
    setIsSending(true);
    try {
      setDone(await send({ kind, role, ...values, services }));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setIsSending(false);
    }
  };

  if (done) {
    return (
      <p data-waitlist-done className="flex items-start gap-2 rounded-xl bg-success-soft px-4 py-3 text-sm text-success-foreground">
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        {done.alreadyJoined ? "আপনার নাম আগেই লেখা আছে।" : isProvider ? "নাম লেখা হয়েছে। চালু হলেই ইমেইলে জানাব — প্রথম মাস বিনামূল্যে।" : "চালু হলেই ইমেইলে জানাব।"}
      </p>
    );
  }

  if (!isProvider) {
    return (
      <form data-waitlist-form={`${kind}-searcher`} onSubmit={handleSubmit} noValidate className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <Input id={`notifyEmail-${kind}`} type="email" label="আপনার ইমেইল" autoComplete="email" value={values.email} onChange={change("email")} className="flex-1" />
        <Input id={`notifyArea-${kind}`} label="এলাকা (ঐচ্ছিক)" value={values.area} onChange={change("area")} className="flex-1" />
        <Button type="submit" isLoading={isSending}>
          চালু হলে জানান
        </Button>
      </form>
    );
  }

  return (
    <form data-waitlist-form={`${kind}-provider`} onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input id="waitName" label="আপনার নাম" autoComplete="name" value={values.name} onChange={change("name")} />
        {kind === "engineer" && <Input id="waitCompany" label="প্রতিষ্ঠানের নাম (থাকলে)" value={values.companyName} onChange={change("companyName")} />}
        <Input id="waitPhone" type="tel" inputMode="tel" label="মোবাইল" placeholder="01XXXXXXXXX" autoComplete="tel" value={values.phone} onChange={change("phone")} />
        <Input id="waitEmail" type="email" label="ইমেইল" autoComplete="email" value={values.email} onChange={change("email")} />
        <Input id="waitArea" label="কোন এলাকায় কাজ করেন" placeholder="যেমন: মিরপুর, ঢাকা" value={values.area} onChange={change("area")} className={kind === "engineer" ? "" : "sm:col-span-2"} />
      </div>
      <fieldset className="flex flex-col gap-1">
        <legend className="text-sm font-medium">কী সেবা দেন</legend>
        <div className="grid gap-x-4 sm:grid-cols-2">
          {WAITLIST_SERVICES[kind].map((item) => (
            <Checkbox key={item} id={`waitService-${item}`} label={item} checked={services.includes(item)} onChange={() => toggle(item)} />
          ))}
        </div>
      </fieldset>
      <Textarea id="waitNote" label={kind === "vehicle" ? "গাড়ির বিবরণ (ঐচ্ছিক)" : "অভিজ্ঞতা বা প্রকল্প (ঐচ্ছিক)"} rows={2} maxLength={300} placeholder={kind === "vehicle" ? "যেমন: ১ টনের পিকআপ, ঢাকার বাইরেও যাই" : "যেমন: ১৫ বছর, ২০টি ভবন শেষ করেছি"} value={values.note} onChange={change("note")} />
      <Button type="submit" size="lg" isLoading={isSending} className="w-full sm:w-fit sm:self-end">
        আগাম নাম লেখান
      </Button>
    </form>
  );
};

export default WaitlistForm;
