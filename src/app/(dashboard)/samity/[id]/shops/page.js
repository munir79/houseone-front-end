"use client";

import { useMemo, useState } from "react";
import { ArrowLeftRight, FileText, LayoutGrid, Pencil, Plus, Search, Store, Trash2 } from "lucide-react";
import { ShopStatementModal } from "@/components/samity/Reports";
import { toast } from "sonner";
import SamityShell from "@/components/samity/SamityShell";
import { ShopFormModal, ShopPeopleModal, ShopsBulkModal } from "@/components/samity/ShopModals";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import EmptyState from "@/components/ui/EmptyState";
import Input from "@/components/ui/Input";
import Skeleton from "@/components/ui/Skeleton";
import { formatMoney } from "@/lib/formatMoney";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { floorText } from "@/lib/samityOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useDeleteSamityShopMutation, useGetSamityShopsQuery } from "@/redux/features/samity/samityApi";

const COLUMNS = "md:grid md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1.6fr)_minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1.2fr)_auto] md:items-center md:gap-4";

// দোকান ও সদস্য — মালিক, যিনি চালান, কে চাঁদা দেন, কত বাকি
const Shops = ({ samity, can }) => {
  const { data, isLoading } = useGetSamityShopsQuery(samity._id);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [isBulk, setIsBulk] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [people, setPeople] = useState(null);
  const [statementOf, setStatementOf] = useState(null);
  const [deleteShop, { isLoading: isDeleting }] = useDeleteSamityShopMutation();

  const shops = useMemo(() => data?.data ?? [], [data]);
  const shown = useMemo(() => {
    const text = search.trim().toLowerCase();
    return text ? shops.filter((shop) => [shop.name, shop.businessName, shop.ownerName, shop.ownerPhone, shop.occupantName].some((value) => value?.toLowerCase().includes(text))) : shops;
  }, [shops, search]);
  const canEdit = can("shops");

  const handleDelete = async () => {
    try {
      await deleteShop({ id: samity._id, shopId: deleting._id }).unwrap();
      toast.success("দোকান মুছে গেছে");
      setDeleting(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "মোছা যায়নি।"));
      setDeleting(null);
    }
  };

  return (
    <Card flush className="overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-border p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
        <Input id="shopSearch" compact type="search" aria-label="Search shops" placeholder="নম্বর, দোকানের নাম, মালিক বা মোবাইল" value={search} onChange={(e) => setSearch(e.target.value)} suffix={<Search className="h-4 w-4 text-muted" aria-hidden="true" />} className="w-full sm:w-72" />
        {canEdit && (
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={() => setIsBulk(true)}>
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              একসাথে দোকান
            </Button>
            <Button size="sm" variant="outline" onClick={() => setEditing("new")}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              দোকান যোগ
            </Button>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="p-4">
          <Skeleton className="h-24 w-full" />
        </div>
      ) : shops.length === 0 ? (
        <EmptyState icon={Store} title="এখনো কোনো দোকান নেই" description={canEdit ? "তলা ধরে একসাথে দোকান যোগ করুন, নম্বর নিজে বসবে।" : "কমিটির কেউ দোকান যোগ করলে এখানে দেখাবে।"} />
      ) : (
        <>
          <div className={`hidden border-b border-border bg-background px-4 py-2 text-xs font-medium text-muted ${COLUMNS}`}>
            <span>নম্বর</span>
            <span>দোকানের নাম</span>
            <span>তলা</span>
            <span>মালিক</span>
            <span>যিনি চালান</span>
            <span>মাসিক চাঁদা</span>
            <span>বাকি</span>
            <span />
          </div>
          <ul data-samity-shops className="divide-y divide-border">
            {shown.map((shop) => (
              <li key={shop._id} data-samity-shop={shop.name} className={`flex flex-col gap-2 px-4 py-3 ${COLUMNS}`}>
                <span className="flex items-start justify-between gap-2 md:contents">
                  <span className="min-w-0 md:contents">
                    <span className="block text-sm font-semibold">{shop.name}</span>
                    <span data-business-name className="block text-sm wrap-break-word md:font-medium">{shop.businessName || <span className="text-muted md:text-xs">নাম নেই</span>}</span>
                  </span>
                  <span className="shrink-0 text-right text-xs text-muted md:text-left md:text-sm md:text-foreground">
                    {floorText(shop.floor)}
                    {shop.block ? ` · ব্লক ${shop.block}` : ""}
                  </span>
                </span>
                <span className="min-w-0 text-sm">
                  <span className="block wrap-break-word">{shop.ownerVacant ? <Badge variant="warning">মালিক নেই</Badge> : shop.ownerName || <span className="text-muted">মালিকের নাম নেই</span>}</span>
                  {shop.ownerPhone && <span className="block text-xs text-muted">{shop.ownerPhone}</span>}
                </span>
                <span className="min-w-0 text-sm">
                  <span className="block wrap-break-word">{shop.occupantName || <span className="text-muted">মালিক নিজে</span>}</span>
                  {shop.payer === "Occupant" && <Badge variant="info">চাঁদা দেন</Badge>}
                </span>
                <span className="text-sm tabular-nums">{formatMoney(shop.monthlyFee)}</span>
                <span>{shop.due > 0 ? <Badge variant="danger">{`${formatMoney(shop.due)} · ${toBanglaNumber(shop.dueMonths)} মাস`}</Badge> : <Badge variant="success">বাকি নেই</Badge>}</span>
                {canEdit ? (
                  <span className="flex gap-1">
                    <button type="button" aria-label={`Statement ${shop.name}`} title="হিসাব, PDF ও মালিকের link" onClick={() => setStatementOf(shop._id)} className="flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-primary-soft hover:text-primary">
                      <FileText className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button type="button" aria-label={`Handover ${shop.name}`} title="হাতবদল ও ইতিহাস" onClick={() => setPeople(shop._id)} className="flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-primary-soft hover:text-primary">
                      <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button type="button" aria-label={`Edit ${shop.name}`} onClick={() => setEditing(shop)} className="flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-primary-soft hover:text-primary">
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button type="button" aria-label={`Delete ${shop.name}`} onClick={() => setDeleting(shop)} className="flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-danger-soft hover:text-danger">
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </span>
                ) : (
                  <span className="flex gap-1">
                    <button type="button" aria-label={`Statement ${shop.name}`} title="হিসাব, PDF ও মালিকের link" onClick={() => setStatementOf(shop._id)} className="flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-primary-soft hover:text-primary">
                      <FileText className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button type="button" aria-label={`Handover ${shop.name}`} title="হাতবদল ও ইতিহাস" onClick={() => setPeople(shop._id)} className="flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-primary-soft hover:text-primary">
                      <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </>
      )}

      {editing && <ShopFormModal samity={samity} shop={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
      {isBulk && <ShopsBulkModal samity={samity} onClose={() => setIsBulk(false)} />}
      {people && <ShopPeopleModal samity={samity} can={can} shopId={people} onClose={() => setPeople(null)} />}
      {statementOf && <ShopStatementModal samity={samity} can={can} shopId={statementOf} onClose={() => setStatementOf(null)} />}
      {deleting && (
        <ConfirmDialog title={`${deleting.name} মুছবেন?`} message="এই দোকান থেকে টাকা নেওয়া হয়ে থাকলে মোছা যায় না।" isLoading={isDeleting} onConfirm={handleDelete} onClose={() => setDeleting(null)} />
      )}
    </Card>
  );
};

const SamityShopsPage = () => <SamityShell title="দোকান ও সদস্য">{(samity, can) => <Shops samity={samity} can={can} />}</SamityShell>;

export default SamityShopsPage;
