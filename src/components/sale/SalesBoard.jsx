"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarClock, Eye, Handshake, PhoneCall, Plus } from "lucide-react";
import { toast } from "sonner";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Drawer, { useDrawerClose } from "@/components/ui/Drawer";
import SaleForm from "@/components/sale/SaleForm";
import EmptyState from "@/components/ui/EmptyState";
import LinkButton from "@/components/ui/LinkButton";
import PageHeader from "@/components/ui/PageHeader";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/formatMoney";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { SALE_KINDS, SALE_STATUS, SALE_TYPES, labelOfSale, salePath } from "@/lib/saleOptions";
import { useDeleteSaleMutation, useGetMySalesQuery, useMarkSaleSoldMutation, useRenewSaleMutation } from "@/redux/features/sale/saleApi";

const dateText = (value) => new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const DAY = 24 * 60 * 60 * 1000;

// সীমার এক লাইন — Payment বন্ধ থাকলে "Unlimited for now"
const quotaText = (quota) => {
  if (!quota || quota.limit === null) return "Unlimited for now";
  return quota.period === "month" ? `${quota.left} of ${quota.limit} left this month` : `${quota.left} of ${quota.limit} left (lifetime, free plan)`;
};

const QuotaChip = ({ label, quota }) => (
  <div data-sale-quota={label} className={cn("flex flex-col rounded-2xl border bg-surface px-4 py-3 shadow-card", quota?.limit !== null && quota?.left === 0 ? "border-warning/50" : "border-border")}>
    <span className="text-xs font-semibold text-muted">{label} sell posts</span>
    <span className="text-sm font-bold">{quotaText(quota)}</span>
    {quota?.limit !== null && quota?.left === 0 && (
      <Link href="/plan" className="mt-0.5 text-xs font-semibold text-primary hover:underline">
        Get Pro for 40 a month
      </Link>
    )}
  </div>
);

const PostRow = ({ post, now, onAsk, onEdit }) => {
  const status = post.isLive ? SALE_STATUS.active : SALE_STATUS[post.status] ?? SALE_STATUS.expired;
  const endsSoon = post.isLive && new Date(post.expiresAt) - now < 7 * DAY;
  const isRemoved = post.status === "removed";
  const canRenew = post.status !== "sold" && !isRemoved && (!post.isLive || endsSoon);
  return (
    <li data-sale-row={post.code} className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-3 shadow-card sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-primary-soft">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {post.photos?.[0] && <img src={post.photos[0].url} alt="" className="h-full w-full object-cover" />}
        </div>
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-1.5">
            <Badge variant={post.kind === "sell" ? "primary" : "info"}>{labelOfSale(SALE_KINDS, post.kind)}</Badge>
            <Badge variant={status.tone}>{status.label}</Badge>
          </p>
          <p className="mt-1 truncate text-sm font-bold">{post.title}</p>
          <p className="truncate text-xs text-muted">
            {labelOfSale(SALE_TYPES, post.type)} · {post.areaName}, {post.district}
            {post.price ? ` · ${formatMoney(post.price)}` : ""}
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-muted">
            <span className="flex items-center gap-1">
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              {post.counts?.views ?? 0} views
            </span>
            <span className="flex items-center gap-1">
              <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
              {post.counts?.contacts ?? 0} took your number
            </span>
            {post.status !== "sold" && (
              <span className={cn("flex items-center gap-1", endsSoon && "font-semibold text-warning-foreground")}>
                <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                {post.isLive ? `Ends ${dateText(post.expiresAt)}` : "Ended"}
              </span>
            )}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 sm:justify-end">
        {post.isLive && (
          <LinkButton href={salePath(post.code)} variant="secondary" size="sm">
            View
          </LinkButton>
        )}
        {post.status !== "sold" && !isRemoved && (
          <Button size="sm" variant="secondary" data-sale-edit onClick={() => onEdit(post)}>
            Edit
          </Button>
        )}
        {canRenew && (
          <Button size="sm" variant="secondary" data-sale-renew onClick={() => onAsk("renew", post)}>
            Renew 60 days
          </Button>
        )}
        {post.kind === "sell" && post.status !== "sold" && !isRemoved && (
          <Button size="sm" variant="secondary" data-sale-sold onClick={() => onAsk("sold", post)}>
            Mark sold
          </Button>
        )}
        <Button size="sm" variant="ghost" className="text-danger!" data-sale-delete onClick={() => onAsk("delete", post)}>
          Delete
        </Button>
      </div>
    </li>
  );
};

const ASKS = {
  renew: { title: "Renew for 60 days?", message: "The post stays live for 60 more days. It doesn't count as a new post.", label: "Renew" },
  sold: { title: "Mark as sold?", message: "It leaves the search. People who open the link will see it's sold.", label: "Mark sold" },
  delete: { title: "Delete this post?", message: "It's removed for good. On the free plan it still counts toward your 2 sell posts.", label: "Delete" },
};

// Drawer এর ভেতরের ফর্ম — save হলে সরে গিয়ে বন্ধ
const FormBody = ({ kind, post }) => {
  const close = useDrawerClose();
  return <SaleForm kind={kind} post={post} onDone={close} onCancel={close} />;
};

const PAGES = {
  sell: { title: "Sell", description: "Sell your land, flat, building or shop. Free, no commission.", add: "New sell post", empty: "No sell posts yet", emptyText: "Post your land, flat, building or shop for sale." },
  buy: { title: "Buy", description: "Tell people what you want to buy — sellers call you directly.", add: "New buy post", empty: "No buy posts yet", emptyText: "Post what you want to buy. These posts are always unlimited." },
};

// কেনা-বেচা — Sell আর Buy আলাদা পাতা; নতুন আর বদল পাশ থেকে Drawer এ
const SalesBoard = ({ kind }) => {
  const page = PAGES[kind];
  const [form, setForm] = useState(null);
  const { data, isLoading } = useGetMySalesQuery();
  const [renew, { isLoading: isRenewing }] = useRenewSaleMutation();
  const [sold, { isLoading: isMarking }] = useMarkSaleSoldMutation();
  const [remove, { isLoading: isDeleting }] = useDeleteSaleMutation();
  const [ask, setAsk] = useState(null);
  // পাতা খোলার সময় — "শিগগির শেষ" এর হিসাব
  const [now] = useState(() => Date.now());
  const posts = (data?.data?.posts ?? []).filter((post) => post.kind === kind);
  const quota = data?.data?.quota;

  const confirm = async () => {
    const work = { renew, sold, delete: remove }[ask.kind];
    try {
      await work(ask.post._id).unwrap();
      toast.success({ renew: "Renewed for 60 days", sold: "Marked sold", delete: "Post deleted" }[ask.kind]);
      setAsk(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't do that. Please try again."));
    }
  };

  return (
    <div data-my-sales={kind} className="flex flex-col gap-5">
      <PageHeader
        title={page.title}
        description={page.description}
        action={
          <Button data-sale-new onClick={() => setForm({ post: null })}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            {page.add}
          </Button>
        }
      />
      {kind === "sell" ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <QuotaChip label="House" quota={quota?.house} />
          <QuotaChip label="Market" quota={quota?.market} />
        </div>
      ) : (
        <p data-sale-buy-note className="rounded-2xl border border-border bg-surface px-4 py-3 text-sm font-semibold shadow-card">Buy posts are always unlimited, on every plan.</p>
      )}

      {isLoading ? (
        <Skeleton className="h-40 w-full rounded-2xl" />
      ) : posts.length === 0 ? (
        <EmptyState icon={Handshake} title={page.empty} description={page.emptyText} />
      ) : (
        <ul className="flex flex-col gap-3">
          {posts.map((post) => (
            <PostRow key={post._id} post={post} now={now} onAsk={(action, picked) => setAsk({ kind: action, post: picked })} onEdit={(picked) => setForm({ post: picked })} />
          ))}
        </ul>
      )}

      {form && (
        <Drawer title={form.post ? "Edit post" : page.add} subtitle={form.post ? form.post.title : kind === "sell" ? "Land, flat, building or shop" : "What, where and your budget"} onClose={() => setForm(null)}>
          <FormBody kind={kind} post={form.post} />
        </Drawer>
      )}
      {ask && <ConfirmDialog title={ASKS[ask.kind].title} message={ask.kind === "delete" && kind === "buy" ? "It is removed for good." : ASKS[ask.kind].message} confirmLabel={ASKS[ask.kind].label} isLoading={isRenewing || isMarking || isDeleting} onConfirm={confirm} onClose={() => setAsk(null)} />}
    </div>
  );
};

export default SalesBoard;
