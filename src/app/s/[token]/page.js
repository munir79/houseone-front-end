"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { ChevronDown, Landmark, Lock, Megaphone, Users, Wallet, X } from "lucide-react";
import { NoticeCard, isNoticeOver } from "@/components/samity/NoticeParts";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import Logo from "@/components/ui/Logo";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/formatMoney";
import { monthName } from "@/lib/samityOptions";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { useGetPublicSamityQuery } from "@/redux/features/samity/samityApi";

const Stat = ({ icon: Icon, label, value, hint }) => (
  <Card className="flex items-center gap-3">
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
      <Icon className="h-5 w-5" aria-hidden="true" />
    </span>
    <span className="min-w-0">
      <span className="block text-xs text-muted">{label}</span>
      <span className="block text-lg font-bold tabular-nums">{value}</span>
      {hint && <span className="block text-xs text-muted">{hint}</span>}
    </span>
  </Card>
);

// একটা মাস — চাপলে খাত ধরে খরচ আর চাঁদা আদায়
const MonthRow = ({ row }) => {
  const [isOpen, setIsOpen] = useState(false);
  const percent = row.billedShops ? Math.round((row.paidShops / row.billedShops) * 100) : null;
  return (
    <li>
      <button type="button" data-public-month={row.month} aria-expanded={isOpen} onClick={() => setIsOpen((prev) => !prev)} className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-4 py-3 text-left hover:bg-background sm:grid-cols-[minmax(0,1.3fr)_repeat(3,minmax(0,1fr))_auto]">
        <span className="flex flex-wrap items-center gap-2 text-sm font-semibold">
          {monthName(row.month)}
          {row.isClosed ? <Badge variant="success">বন্ধ ✓</Badge> : <Badge variant="warning">হিসাব চলছে</Badge>}
        </span>
        <ChevronDown className={cn("h-4 w-4 text-muted transition-transform sm:order-last", isOpen && "rotate-180")} aria-hidden="true" />
        <span className="text-sm text-success tabular-nums sm:text-right">
          <span className="text-xs text-muted sm:hidden">আয় </span>+{formatMoney(row.income)}
        </span>
        <span className="text-sm text-danger tabular-nums sm:text-right">
          <span className="text-xs text-muted sm:hidden">খরচ </span>−{formatMoney(row.expense)}
        </span>
        <span className="text-sm font-bold tabular-nums sm:text-right">
          <span className="text-xs font-normal text-muted sm:hidden">মাস শেষে </span>
          {formatMoney(row.closing)}
        </span>
      </button>
      {isOpen && (
        <div data-public-month-detail className="grid gap-3 bg-background px-4 py-3 text-sm sm:grid-cols-2">
          <div>
            <p className="mb-1 font-semibold">খাত ধরে খরচ</p>
            {row.byCategory.length === 0 ? (
              <p className="text-muted">এ মাসে খরচ নেই।</p>
            ) : (
              <dl className="flex flex-col gap-1">
                {row.byCategory.map(({ category, amount }) => (
                  <div key={category} className="flex justify-between gap-3">
                    <dt className="min-w-0 wrap-break-word">{category}</dt>
                    <dd className="shrink-0 tabular-nums">{formatMoney(amount)}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          <div>
            <p className="mb-1 font-semibold">চাঁদা আদায়</p>
            {percent === null ? (
              <p className="text-muted">এ মাসের বিল হয়নি।</p>
            ) : (
              <p>
                {toBanglaNumber(row.billedShops)}টি দোকানের মধ্যে {toBanglaNumber(row.paidShops)}টি পুরো দিয়েছে ({toBanglaNumber(percent)}%)
              </p>
            )}
            <p className="mt-1 text-muted">আগের মাস থেকে তহবিল {formatMoney(row.opening)}</p>
          </div>
        </div>
      )}
    </li>
  );
};

// সদস্যদের দেখার পাতা — login নেই; মোট হিসাব, নোটিশ, কমিটি; কারও ব্যক্তিগত তথ্য নেই
const SamityViewPage = () => {
  const { token } = useParams();
  const { data, error, isLoading } = useGetPublicSamityQuery(token);
  const view = data?.data;
  const [showOld, setShowOld] = useState(false);

  if (isLoading) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-4 px-4 py-6">
        <Skeleton className="h-24 w-full rounded-2xl" />
        <Skeleton className="h-72 w-full rounded-2xl" />
      </main>
    );
  }

  if (error || !view) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-md flex-col gap-4 px-4 py-6">
        <div className="flex justify-center">
          <Logo />
        </div>
        <Card className="flex flex-col items-center gap-2 py-10 text-center">
          <X className="h-10 w-10 text-danger" strokeWidth={1.5} aria-hidden="true" />
          <h1 className="text-lg font-semibold">এই link আর চালু নেই</h1>
          <p className="text-sm text-muted">সমিতির কমিটির কাছে নতুন link চেয়ে নিন।</p>
        </Card>
      </main>
    );
  }

  const current = view.notices.filter((notice) => !isNoticeOver(notice));
  const old = view.notices.filter(isNoticeOver);

  return (
    <main data-samity-view className="mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-5 px-4 py-6">
      <header className="flex flex-col gap-3">
        <Logo />
        <div className="min-w-0">
          <h1 className="text-xl font-bold wrap-break-word sm:text-2xl">{view.name}</h1>
          <p className="text-sm text-muted">{[view.marketName, view.area, view.city].filter(Boolean).join(" · ")}</p>
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        <Stat icon={Landmark} label="মোট তহবিল" value={formatMoney(view.fund)} hint={`${toBanglaNumber(view.shopCount)}টি দোকান`} />
        <Stat icon={Wallet} label="কমিটির হাতে নগদ" value={formatMoney(view.cash)} />
        {view.accounts !== null && <Stat icon={Landmark} label="ব্যাংক ও মোবাইল ব্যাংকিং" value={formatMoney(view.accounts)} />}
      </div>

      {current.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <Megaphone className="h-5 w-5 text-primary" aria-hidden="true" />
            নোটিশ
          </h2>
          {current.map((notice) => (
            <NoticeCard key={notice._id} notice={notice} />
          ))}
        </section>
      )}
      {old.length > 0 && (
        <section className="flex flex-col gap-3">
          <button type="button" aria-expanded={showOld} onClick={() => setShowOld((prev) => !prev)} className="flex w-fit items-center gap-1 text-sm font-semibold text-muted hover:text-foreground">
            পুরনো নোটিশ ({toBanglaNumber(old.length)})
            <ChevronDown className={cn("h-4 w-4 transition-transform", showOld && "rotate-180")} aria-hidden="true" />
          </button>
          {showOld && old.map((notice) => <NoticeCard key={notice._id} notice={notice} />)}
        </section>
      )}

      <Card flush className="overflow-hidden">
        <div className="border-b border-border px-4 py-3">
          <h2 className="text-base font-bold">মাসে মাসে হিসাব</h2>
          <p className="text-xs text-muted">মাসে চাপলে খাত ধরে খরচ আর চাঁদা আদায় দেখাবে। &quot;হিসাব চলছে&quot; মানে মাসটা এখনো চূড়ান্ত নয়।</p>
        </div>
        <div className="hidden border-b border-border bg-background px-4 py-2 text-xs font-medium text-muted sm:grid sm:grid-cols-[minmax(0,1.3fr)_repeat(3,minmax(0,1fr))_1rem] sm:gap-3">
          <span>মাস</span>
          <span className="text-right">আয়</span>
          <span className="text-right">খরচ</span>
          <span className="text-right">মাস শেষে তহবিল</span>
          <span />
        </div>
        <ul data-public-months className="divide-y divide-border">
          {view.months.map((row) => (
            <MonthRow key={row.month} row={row} />
          ))}
        </ul>
      </Card>

      <Card>
        <h2 className="mb-2 flex items-center gap-2 text-base font-bold">
          <Users className="h-5 w-5 text-primary" aria-hidden="true" />
          কমিটি
        </h2>
        <ul data-public-committee className="grid gap-2 sm:grid-cols-2">
          {view.committee.map((person, index) => (
            <li key={index} className="rounded-xl bg-background px-3 py-2 text-sm">
              <span className="block font-semibold wrap-break-word">{person.name}</span>
              <span className="block text-xs text-muted">{person.roles.join(", ")}</span>
            </li>
          ))}
        </ul>
      </Card>

      <p className="flex items-center justify-center gap-1.5 pb-4 text-center text-xs text-muted">
        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
        শুধু দেখার জন্য · কোনো দোকানের বাকি বা কারও ব্যক্তিগত তথ্য এখানে দেখানো হয় না · HouseOne
      </p>
    </main>
  );
};

export default SamityViewPage;
