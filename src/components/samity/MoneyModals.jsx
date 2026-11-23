"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, FileText, MessageCircle } from "lucide-react";
import { ReceiptPdfModal } from "@/components/samity/Reports";
import { toast } from "sonner";
import Button, { buttonClasses } from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import { formatMoney } from "@/lib/formatMoney";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { PAYMENT_METHODS, methodLabel } from "@/lib/paymentOptions";
import { DEFAULT_EXPENSE_CATEGORIES, billTitle, handKey, monthName, placeOptions, todayInput } from "@/lib/samityOptions";

const shopText = (number, businessName) => (businessName ? `${number} (${businessName})` : number);
import { formatDate } from "@/lib/tenancyOptions";
import { useAddSamityExpenseMutation, useCollectSamityFeeMutation, useGetSamityMonthsQuery } from "@/redux/features/samity/samityApi";

// কোন মাসগুলো বন্ধ — বন্ধ মাসের তারিখ বাছলে কারণ লাগে
export const useClosedMonths = (samityId) => {
  const { data } = useGetSamityMonthsQuery(samityId);
  return new Set((data?.data?.rows ?? []).filter(({ isClosed }) => isClosed).map(({ month }) => month));
};

// বন্ধ মাসে লেখা — অনুমতি থাকলে কারণ লেখার ঘর, না থাকলে স্পষ্ট বার্তা
export const LateNotice = ({ month, canLate, reason, onReason }) =>
  canLate ? (
    <div data-late-entry className="flex flex-col gap-2 rounded-xl border border-warning/40 bg-warning-soft p-3">
      <p className="flex items-start gap-2 text-sm font-semibold text-warning-foreground">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        {monthName(month)} এর হিসাব বন্ধ। এখানে লিখলে &quot;বন্ধের পরে যোগ&quot; চিহ্ন থাকবে আর পরিচালকেরা জানবেন।
      </p>
      <Textarea id="lateReason" label="কারণ" rows={2} placeholder="যেমন: দোকান G-05 এর মালিক ৩০ তারিখে দিয়েছিলেন, রসিদ তোলা বাকি ছিল" value={reason} onChange={(e) => onReason(e.target.value)} />
    </div>
  ) : (
    <p data-late-blocked className="rounded-xl border border-danger/30 bg-danger-soft px-3 py-2.5 text-sm text-danger-foreground">
      {monthName(month)} এর হিসাব বন্ধ। বন্ধ মাসের তারিখে লেখার অনুমতি আপনার পদে নেই।
    </p>
  );

const receiptMessage = (samity, receipt) =>
  `${samity.name}\nরসিদ নং ${receipt.receiptNo}\nদোকান ${shopText(receipt.shopName, receipt.businessName)} · ${billTitle(receipt)}\nটাকা ${formatMoney(receipt.amount)} (${methodLabel(receipt.method)}) · ${formatDate(receipt.paidAt)}${receipt.toAccountName ? `\nজমা হয়েছে: ${receipt.toAccountName}${receipt.trxId ? ` (${receipt.trxId})` : ""}` : ""}\nগ্রহণকারী: ${receipt.collectorName}${receipt.collectorRoles ? ` (${receipt.collectorRoles})` : ""}\nধন্যবাদ।`;

// চাঁদা নেওয়া — একটা বিল থেকে; টাকা নিজের হাতে বা সরাসরি সমিতির account এ; তারপর রসিদ WhatsApp এ
export const CollectModal = ({ samity, bill, can, onClose }) => {
  const closed = useClosedMonths(samity._id);
  const accounts = samity.accounts.filter(({ isArchived }) => !isArchived);
  const balance = bill.amount - bill.paid;
  const [amount, setAmount] = useState(String(balance));
  const [method, setMethod] = useState("Cash");
  const [toAccount, setToAccount] = useState("");
  const [trxId, setTrxId] = useState("");
  const [paidAt, setPaidAt] = useState(todayInput());
  const [reason, setReason] = useState("");
  const [done, setDone] = useState(null);
  const [isPdf, setIsPdf] = useState(false);
  const [collect, { isLoading }] = useCollectSamityFeeMutation();

  const month = paidAt.slice(0, 7);
  const isLate = closed.has(month);
  const blocked = isLate && !can("lateEntry");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!Number(amount) || Number(amount) > balance) return toast.error(`১ থেকে ${formatMoney(balance)} এর মধ্যে লিখুন`);
    if (isLate && !reason.trim()) return toast.error("বন্ধ মাসে লিখতে কারণ লিখুন");
    try {
      const { data } = await collect({ id: samity._id, billId: bill._id, amount: Number(amount), method, paidAt, ...(toAccount ? { toAccount, trxId } : {}), ...(isLate ? { lateReason: reason } : {}) }).unwrap();
      toast.success(`রসিদ ${data.receiptNo} তৈরি হয়েছে`);
      setDone(data);
    } catch (err) {
      toast.error(getErrorMessage(err, "টাকা নেওয়া যায়নি। আবার চেষ্টা করুন।"));
    }
  };

  if (done && isPdf) return <ReceiptPdfModal samity={samity} receipt={done} onClose={() => setIsPdf(false)} />;

  if (done) {
    return (
      <Modal title="রসিদ তৈরি হয়েছে" onClose={onClose}>
        <div data-receipt-done className="flex flex-col gap-4">
          <p className="flex items-center gap-2 rounded-xl bg-success-soft px-4 py-3 text-sm font-semibold text-success-foreground">
            <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
            {done.receiptNo} · {done.shopName} · {formatMoney(done.amount)}
          </p>
          <pre className="rounded-xl bg-background p-3 text-sm whitespace-pre-wrap">{receiptMessage(samity, done)}</pre>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={onClose}>
              বন্ধ করুন
            </Button>
            <Button variant="outline" onClick={() => setIsPdf(true)}>
              <FileText className="h-4 w-4" aria-hidden="true" />
              রসিদ PDF
            </Button>
            {done.payerPhone && (
              <a href={`https://wa.me/88${done.payerPhone}?text=${encodeURIComponent(receiptMessage(samity, done))}`} target="_blank" rel="noreferrer" className={buttonClasses({})}>
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                WhatsApp-এ পাঠান
              </a>
            )}
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal title="চাঁদা নিন" onClose={onClose}>
      <form data-collect onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <p className="rounded-xl bg-background px-3 py-2 text-sm">
          <span className="font-semibold">{shopText(bill.shopName, bill.businessName)}</span>
          {bill.payer?.name ? ` · ${bill.payer.name}` : ""} · {billTitle(bill)} · বাকি {formatMoney(balance)}
        </p>
        <div className="grid grid-cols-2 gap-4">
          <Input id="collectAmount" type="number" inputMode="numeric" min="1" label="টাকা (৳)" value={amount} onChange={(e) => setAmount(e.target.value)} />
          <Select id="collectMethod" label="কীভাবে" options={PAYMENT_METHODS} value={method} onChange={(e) => setMethod(e.target.value)} />
          <Input id="collectDate" type="date" label="কবে পেলেন" min={`${samity.startMonth}-01`} max={todayInput()} value={paidAt} onChange={(e) => setPaidAt(e.target.value)} className="col-span-2" />
          {accounts.length > 0 && (
            <Select
              id="collectTo"
              label="টাকা কোথায় গেল"
              options={[{ value: "", label: "আমার হাতে" }, ...accounts.map(({ _id, name }) => ({ value: _id, label: `সরাসরি ${name} এ` }))]}
              value={toAccount}
              onChange={(e) => setToAccount(e.target.value)}
              className="col-span-2"
            />
          )}
          {toAccount && <Input id="collectTrx" label="লেনদেন নম্বর (ঐচ্ছিক)" placeholder="যেমন: bKash TrxID" value={trxId} onChange={(e) => setTrxId(e.target.value)} className="col-span-2" />}
        </div>
        {isLate && <LateNotice month={month} canLate={can("lateEntry")} reason={reason} onReason={setReason} />}
        <p className="text-xs text-muted">টাকা যেদিন হাতে পেয়েছেন সেই তারিখ দিন — তহবিলে সেই মাসেই গোনা হবে।</p>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isLoading} disabled={blocked}>
            টাকা নিন
          </Button>
        </div>
      </form>
    </Modal>
  );
};

// খরচ যোগ — কার হাতের নগদ থেকে বা কোন account থেকে, কোন খাত
export const ExpenseModal = ({ samity, categories: given = [], can, onClose }) => {
  // খাতের তালিকা না এলেও চেনা খাতগুলো থাকে
  const categories = given.length > 0 ? given : DEFAULT_EXPENSE_CATEGORIES;
  const closed = useClosedMonths(samity._id);
  const myUser = samity.members.find(({ _id }) => _id === samity.me.memberId)?.user ?? "";
  const [values, setValues] = useState({ category: categories[0] ?? "", customCategory: "", amount: "", paidAt: todayInput(), from: handKey(myUser), trxId: "", note: "" });
  const [reason, setReason] = useState("");
  const [addExpense, { isLoading }] = useAddSamityExpenseMutation();

  const change = (field) => (e) => setValues((prev) => ({ ...prev, [field]: e.target.value }));
  const month = values.paidAt.slice(0, 7);
  const isLate = closed.has(month);
  const blocked = isLate && !can("lateEntry");
  const category = values.category === "__new" ? values.customCategory.trim() : values.category;
  const fromAccount = values.from.startsWith("a:") ? values.from.slice(2) : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!category) return toast.error("খরচের খাত লিখুন");
    if (!Number(values.amount)) return toast.error("টাকার অঙ্ক লিখুন");
    if (isLate && !reason.trim()) return toast.error("বন্ধ মাসে লিখতে কারণ লিখুন");
    try {
      await addExpense({
        id: samity._id,
        category,
        amount: Number(values.amount),
        paidAt: values.paidAt,
        ...(fromAccount ? { fromAccount, trxId: values.trxId } : { paidBy: values.from.slice(2) }),
        note: values.note,
        ...(isLate ? { lateReason: reason } : {}),
      }).unwrap();
      toast.success("খরচ যোগ হয়েছে");
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err, "খরচ যোগ হয়নি।"));
    }
  };

  return (
    <Modal title="খরচ যোগ" onClose={onClose}>
      <form data-expense-form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4">
          <Select id="expenseCategory" label="খাত" options={[...categories.map((item) => ({ value: item, label: item })), { value: "__new", label: "নতুন খাত…" }]} value={values.category} onChange={change("category")} className="col-span-2" />
          {values.category === "__new" && <Input id="expenseNewCategory" label="নতুন খাতের নাম" value={values.customCategory} onChange={change("customCategory")} className="col-span-2" />}
          <Input id="expenseAmount" type="number" inputMode="numeric" min="1" label="টাকা (৳)" value={values.amount} onChange={change("amount")} />
          <Input id="expenseDate" type="date" label="কবে" min={`${samity.startMonth}-01`} max={todayInput()} value={values.paidAt} onChange={change("paidAt")} />
          <Select id="expenseFrom" label="টাকা কোথা থেকে দিলেন" options={placeOptions(samity).map((option) => ({ ...option, label: option.value.startsWith("a:") ? `${option.label} থেকে` : option.label.replace(/ এর হাতে$/, " এর হাতের নগদ") }))} value={values.from} onChange={change("from")} className="col-span-2" />
          {fromAccount && <Input id="expenseTrx" label="চেক বা লেনদেন নম্বর (ঐচ্ছিক)" value={values.trxId} onChange={change("trxId")} className="col-span-2" />}
          <Input id="expenseNote" label="নোট (ঐচ্ছিক)" placeholder="যেমন: নভেম্বরের বেতন, রফিক" value={values.note} onChange={change("note")} className="col-span-2" />
        </div>
        {isLate && <LateNotice month={month} canLate={can("lateEntry")} reason={reason} onReason={setReason} />}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isLoading} disabled={blocked}>
            খরচ যোগ করুন
          </Button>
        </div>
      </form>
    </Modal>
  );
};

// বাতিল — মোছে না, কারণ লাগে
export const VoidModal = ({ title, description, isLoading, onConfirm, onClose }) => {
  const [reason, setReason] = useState("");
  return (
    <Modal title={title} onClose={onClose}>
      <div data-void-modal className="flex flex-col gap-4">
        <p className="text-sm text-muted">{description}</p>
        <Textarea id="voidReason" label="বাতিলের কারণ" rows={2} value={reason} onChange={(e) => setReason(e.target.value)} />
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="danger" isLoading={isLoading} disabled={!reason.trim()} onClick={() => onConfirm(reason.trim())}>
            বাতিল করুন
          </Button>
        </div>
      </div>
    </Modal>
  );
};
