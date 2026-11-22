"use client";

import { useState } from "react";
import { Plus, Receipt } from "lucide-react";
import { toast } from "sonner";
import { ExpenseModal, VoidModal } from "@/components/samity/MoneyModals";
import SamityShell from "@/components/samity/SamityShell";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Select from "@/components/ui/Select";
import Skeleton from "@/components/ui/Skeleton";
import { formatMoney } from "@/lib/formatMoney";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { monthName, monthsSince, thisMonth } from "@/lib/samityOptions";
import { formatDate } from "@/lib/tenancyOptions";
import { useGetSamityExpensesQuery, useVoidSamityExpenseMutation } from "@/redux/features/samity/samityApi";

// সমিতির খরচ — কে খরচ করলেন, খাত; বাতিল হয় কারণসহ
const Expenses = ({ samity, can }) => {
  const [month, setMonth] = useState(thisMonth());
  const [isAdding, setIsAdding] = useState(false);
  const [voiding, setVoiding] = useState(null);
  const { data, isLoading } = useGetSamityExpensesQuery({ id: samity._id, month });
  const [voidExpense, { isLoading: isVoiding }] = useVoidSamityExpenseMutation();
  const rows = data?.data?.rows ?? [];
  const total = rows.filter(({ status }) => status === "Active").reduce((sum, { amount }) => sum + amount, 0);

  const handleVoid = async (reason) => {
    try {
      await voidExpense({ id: samity._id, expenseId: voiding._id, reason }).unwrap();
      toast.success("খরচ বাতিল হয়েছে");
      setVoiding(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "বাতিল হয়নি।"));
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Select id="expenseMonth" compact aria-label="Month" options={monthsSince(samity.startMonth).map((value) => ({ value, label: monthName(value) }))} value={month} onChange={(e) => setMonth(e.target.value)} className="w-full sm:w-48" />
        {can("expense") && (
          <Button size="sm" disabled={isLoading} onClick={() => setIsAdding(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            খরচ যোগ
          </Button>
        )}
      </div>

      {isLoading ? (
        <Skeleton className="h-48 w-full rounded-2xl" />
      ) : (
        <Card flush className="overflow-hidden">
          <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
            <h2 className="text-base font-bold">{monthName(month)} এর খরচ</h2>
            <span data-expense-total className="text-base font-bold tabular-nums">
              {formatMoney(total)}
            </span>
          </div>
          {rows.length === 0 ? (
            <EmptyState icon={Receipt} title="এই মাসে কোনো খরচ নেই" description="দারোয়ানের বেতন, বিদ্যুৎ, মেরামত — যা খরচ হয় লিখে রাখুন।" />
          ) : (
            <ul data-samity-expenses className="divide-y divide-border">
              {rows.map((row) => {
                const isVoid = row.status === "Void";
                return (
                  <li key={row._id} data-samity-expense={row.category} className="flex flex-col gap-1 px-4 py-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className={isVoid ? "text-sm text-muted line-through" : "text-sm font-semibold"}>
                        {row.category}
                        {row.note ? <span className="font-normal text-muted"> · {row.note}</span> : null}
                      </span>
                      <span className="flex items-center gap-2">
                        <span className={isVoid ? "text-sm text-muted line-through tabular-nums" : "text-sm font-semibold tabular-nums"}>{formatMoney(row.amount)}</span>
                        {isVoid && <Badge variant="danger">বাতিল</Badge>}
                        {row.late && <Badge variant="warning">বন্ধের পরে যোগ</Badge>}
                        {!isVoid && can("expense") && (
                          <Button size="sm" variant="ghost" onClick={() => setVoiding(row)}>
                            বাতিল
                          </Button>
                        )}
                      </span>
                    </div>
                    <p className="text-xs text-muted">
                      {formatDate(row.paidAt)} · {row.fromAccountName ? `${row.fromAccountName} থেকে · লিখেছেন ${row.paidByName}` : `${row.paidByName} এর হাত থেকে`}
                      {row.trxId ? ` · ${row.trxId}` : ""}
                    </p>
                    {row.late && <p className="text-xs text-warning-foreground">বন্ধের পরে যোগ · {row.late.byName} · কারণ: {row.late.reason}</p>}
                    {isVoid && <p className="text-xs text-danger">বাতিল করেছেন {row.voidedByName} · কারণ: {row.voidReason}</p>}
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      )}

      {isAdding && <ExpenseModal samity={samity} categories={data?.data?.categories ?? []} can={can} onClose={() => setIsAdding(false)} />}
      {voiding && <VoidModal title="খরচ বাতিল" description="খরচ মুছে যাবে না — বাতিল দাগ পড়বে, আর যেখান থেকে খরচ হয়েছিল (কারও হাত বা account) সেখানে টাকা আবার ফিরবে।" isLoading={isVoiding} onConfirm={handleVoid} onClose={() => setVoiding(null)} />}
    </div>
  );
};

const SamityExpensesPage = () => <SamityShell title="খরচ">{(samity, can) => <Expenses samity={samity} can={can} />}</SamityShell>;

export default SamityExpensesPage;
