"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowUpRight, BadgeCheck, Download, Info, ScrollText } from "lucide-react";
import { toast } from "sonner";
import PaymentHistory from "@/components/billing/PaymentHistory";
import ProviderBuyBox, { BILLING_TEXT, billingStatus } from "@/components/billing/ProviderBuyBox";
import ScoreRing from "@/components/engineer/ScoreRing";
import PdfSheet, { SheetRows, SheetSection } from "@/components/ui/PdfSheet";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { downloadPdf } from "@/lib/pdf";
import { toBanglaNumber } from "@/lib/toBanglaNumber";
import { PAGE_TEXT, PLAN_NAMES, PLAN_TABLE, RULES, SCORE_TEXT, tipText } from "@/lib/vehicleRules";
import { useGetBillingPaymentsQuery, useGetBillingPlansQuery, useGetMyBillingQuery } from "@/redux/features/billing/billingApi";
import { useGetMyVehicleProfileQuery, useGetVehiclePlanQuery } from "@/redux/features/vehicle/vehicleApi";

const dateOf = (value, lang) => new Date(value).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", { day: "numeric", month: "long", year: "numeric" });

const Bar = ({ value, max }) => (
  <span className="block h-1.5 overflow-hidden rounded-full bg-chart-track/60" aria-hidden="true">
    <span className="block h-full rounded-full bg-primary" style={{ width: `${Math.min(100, (Math.max(0, value) / Math.max(1, max)) * 100)}%` }} />
  </span>
);

// প্ল্যান ও নিয়ম — package, ব্যবহার, score আর সব নিয়ম; প্রথমে বাংলায়, English বোতামে; যে ভাষায় দেখছেন সেই ভাষায় PDF (engineer এর পাতার মতো)
const VehiclePlanPage = () => {
  const { data, isLoading } = useGetVehiclePlanQuery(undefined, { refetchOnMountOrArgChange: 60 });
  const { data: mine } = useGetMyVehicleProfileQuery();
  const [lang, setLang] = useState("bn");
  const [isSaving, setIsSaving] = useState(false);
  const sheetRef = useRef(null);
  const plan = data?.data;
  const profile = mine?.data;
  // আসল package — Payment চালু হলে Trial/Free/Pro/Business, না হলে চালুর উপহার
  const { data: billingData } = useGetMyBillingQuery();
  const { data: plansData } = useGetBillingPlansQuery();
  const { data: paymentsData } = useGetBillingPaymentsQuery();
  const billing = billingData?.data?.products?.find(({ product }) => product === "vehicle");
  const buyKey = profile?.kind === "company" ? "business" : "pro";
  const buyPrice = plansData?.data?.products?.vehicle?.plans?.[buyKey]?.price;
  const t = PAGE_TEXT[lang];
  const scoreText = SCORE_TEXT[lang];
  const number = (value) => (lang === "bn" ? toBanglaNumber(value) : String(value));

  if (isLoading || !plan) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-32 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const { score } = plan;
  const planName = billing?.live ? BILLING_TEXT[lang].plans[billing.plan] : plan.isLaunch ? t.launch : PLAN_NAMES[lang][plan.plan];
  const planStatus = billingStatus(billing, lang);
  const photosText = `${number(plan.photos.used)} / ${number(plan.photos.limit)}`;
  const vehiclesText = plan.vehicles.limit === null ? `${number(plan.vehicles.used)} · ${t.unlimited}` : `${number(plan.vehicles.used)} / ${number(plan.vehicles.limit)}`;
  const bidsText = plan.bids?.limit === null || plan.bids?.limit === undefined ? `${number(plan.bidsThisMonth)} · ${t.unlimited}` : `${number(plan.bids.used)} / ${number(plan.bids.limit)}`;
  const marks = score?.marks?.count > 0 ? score.marks : null;

  const handleDownload = async () => {
    setIsSaving(true);
    try {
      await downloadPdf(sheetRef.current, `Grihox-Plan-and-Rules-${lang === "bn" ? "Bangla" : "English"}.pdf`);
    } catch {
      toast.error(t.pdfError);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div data-plan-page lang={lang} className="@container flex flex-col gap-4">
      {/* উপরে গাঢ় সবুজ — শিরোনাম, ভাষা, PDF */}
      <section className="relative isolate overflow-hidden rounded-2xl bg-linear-to-br from-sidebar via-sidebar to-sidebar-end p-4 shadow-card @xl:p-5">
        <div className="absolute -top-16 -right-10 -z-10 h-48 w-48 rounded-full bg-sidebar-accent/15 blur-3xl" aria-hidden="true" />
        <div className="flex flex-col gap-3 @2xl:flex-row @2xl:items-center @2xl:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sidebar-accent/20 text-sidebar-accent">
              <ScrollText className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h1 className="text-xl font-bold text-sidebar-foreground @xl:text-2xl">{t.title}</h1>
              <p className="mt-0.5 text-sm text-sidebar-foreground/75">{t.subtitle}</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <div role="group" aria-label="Language" className="flex rounded-lg border border-sidebar-foreground/20 bg-sidebar-foreground/8 p-0.5">
              {[
                { value: "bn", label: "বাংলা" },
                { value: "en", label: "English" },
              ].map(({ value, label }) => (
                <button key={value} type="button" aria-pressed={lang === value} data-plan-lang={value} onClick={() => setLang(value)} className={cn("min-h-9 rounded-md px-3 text-sm font-semibold transition-colors", lang === value ? "bg-sidebar-accent text-sidebar" : "text-sidebar-foreground/80 hover:text-sidebar-foreground")}>
                  {label}
                </button>
              ))}
            </div>
            <button type="button" onClick={handleDownload} disabled={isSaving} data-plan-pdf className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-sidebar-accent px-3 text-sm font-semibold text-sidebar transition-opacity hover:opacity-90 disabled:opacity-60">
              <Download className="h-4 w-4" aria-hidden="true" />
              {t.download}
            </button>
          </div>
        </div>
      </section>

      {/* কেনা — নিজের গাড়ি হলে Pro, কোম্পানি হলে Business; শুধু মালিক কেনেন */}
      {buyPrice && profile?.myRole !== "manager" && (
        <section data-plan-buy className="grid grid-cols-1 gap-4 rounded-2xl border border-border bg-surface p-4 shadow-card @xl:p-5 @3xl:grid-cols-2">
          <div className="flex flex-col justify-center gap-1">
            <h2 className="text-base font-bold">{BILLING_TEXT[lang].plans[buyKey]}</h2>
            <p className="text-sm text-muted">{buyKey === "business" ? (lang === "bn" ? "কোম্পানির জন্য — সীমাহীন গাড়ি আর বিড, ম্যানেজার, ২০টা গ্যারেজ আর যাচাই করা কোম্পানি চিহ্ন।" : "For companies — unlimited vehicles and bids, managers, 20 garages and a verified company badge.") : lang === "bn" ? "সীমাহীন গাড়ি আর বিড, নতুন অনুরোধের খবর সাথে সাথে, নম্বর দেখা যায়, খোঁজায় আগে।" : "Unlimited vehicles and bids, instant request notices, your number shown and listed first."}</p>
          </div>
          <ProviderBuyBox product="vehicle" planKey={buyKey} price={buyPrice} lang={lang} isLive={Boolean(billing?.live)} isRenew={billing?.plan === buyKey} />
        </section>
      )}

      <div className="grid grid-cols-1 items-start gap-4 @3xl:grid-cols-2">
        {/* package আর ব্যবহার */}
        <section data-plan-package className="flex min-w-0 flex-col gap-4 rounded-2xl border border-border bg-surface p-4 shadow-card @xl:p-5">
          <h2 className="text-base font-bold">{t.yourPlan}</h2>
          <div className="rounded-xl bg-linear-to-br from-primary-soft to-surface p-3.5">
            <p className="flex items-center gap-1.5 text-lg font-bold text-primary">
              <BadgeCheck className="h-5 w-5" aria-hidden="true" />
              {planName}
            </p>
            {planStatus ? (
              <p data-plan-status className="mt-1 text-sm text-muted">
                {planStatus}
              </p>
            ) : (
              plan.isLaunch && <p className="mt-1 text-sm text-muted">{t.launchNote}</p>
            )}
          </div>
          <dl className="grid grid-cols-2 gap-3 @lg:grid-cols-3">
            <div className="rounded-lg border border-border bg-background/60 p-3">
              <dt className="text-xs text-muted">{t.vehicles}</dt>
              <dd data-plan-vehicles className={cn("mt-0.5 font-bold tabular-nums", plan.vehicles.limit !== null && plan.vehicles.used > plan.vehicles.limit && "text-warning-foreground")}>{vehiclesText}</dd>
            </div>
            <div className="rounded-lg border border-border bg-background/60 p-3">
              <dt className="text-xs text-muted">{t.photos}</dt>
              <dd data-plan-photos className="mt-0.5 font-bold tabular-nums">{photosText}</dd>
            </div>
            <div className="rounded-lg border border-border bg-background/60 p-3">
              <dt className="text-xs text-muted">{t.bids}</dt>
              <dd data-plan-bids className="mt-0.5 font-bold tabular-nums">{bidsText}</dd>
            </div>
          </dl>
          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-semibold">{t.plans}</h3>
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full min-w-md text-left text-xs">
                <thead className="bg-background text-muted">
                  <tr>
                    {PLAN_TABLE[lang].head.map((cell, index) => (
                      <th key={cell || index} className="px-2.5 py-2 font-semibold">
                        {cell}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {PLAN_TABLE[lang].rows.map(([label, ...cells]) => (
                    <tr key={label}>
                      <th scope="row" className="px-2.5 py-2 font-medium">
                        {label}
                      </th>
                      {cells.map((cell, index) => (
                        <td key={index} className="px-2.5 py-2">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* score */}
        {score && (
          <section data-plan-score className="flex min-w-0 flex-col gap-4 rounded-2xl border border-border bg-linear-to-br from-surface to-primary-soft/50 p-4 shadow-card @xl:p-5">
            <h2 className="text-base font-bold">{t.yourScore}</h2>
            <div className="flex items-center gap-4">
              <ScoreRing score={score.score} size="lg" />
              <div className="min-w-0 text-sm">
                {score.proFirst && (
                  <p data-plan-pro-first className="mb-1.5 inline-flex items-center gap-1 rounded-md bg-sidebar px-2 py-0.5 text-xs font-bold text-sidebar-accent">
                    <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.proFirst}
                  </p>
                )}
                <p className={cn(score.premium.reason === "full" ? "text-muted" : "font-medium text-warning-foreground")}>{scoreText.premium[score.premium.reason]}</p>
                {marks && marks.count >= 2 && <p className="mt-1 font-medium text-danger">{scoreText.marksWarning}</p>}
              </div>
            </div>
            <ul className="flex flex-col gap-2.5">
              {score.parts.map((part) => (
                <li key={part.key} data-plan-part={part.key} className="flex flex-col gap-1">
                  <span className="flex justify-between gap-2 text-sm">
                    <span className="font-medium">
                      {scoreText.parts[part.key]}
                      {part.key === "rating" && !score.isRated && <span className="text-xs font-normal text-muted"> ({scoreText.unrated})</span>}
                    </span>
                    <span className="shrink-0 text-muted tabular-nums">
                      {number(part.points)}/{number(part.max)}
                    </span>
                  </span>
                  <Bar value={part.points} max={part.max} />
                </li>
              ))}
              {marks && (
                <li data-plan-part="marks" className="flex items-start justify-between gap-2 rounded-lg bg-danger-soft/60 px-3 py-2 text-sm text-danger-foreground">
                  <span className="flex min-w-0 items-start gap-1.5 font-medium">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    {scoreText.marks(number(marks.count))}
                  </span>
                  <span className="shrink-0 font-bold tabular-nums">{number(marks.points)}</span>
                </li>
              )}
            </ul>
            {score.tips.length > 0 && (
              <div className="flex flex-col gap-2">
                <h3 className="text-sm font-semibold">{t.nextSteps}</h3>
                {score.tips.map((tip) => (
                  <Link key={tip.key} href={tip.href} data-plan-tip={tip.key} className="flex items-center gap-3 rounded-lg border border-border bg-surface px-3 py-2.5 text-sm transition-colors hover:border-primary/50">
                    <span className="min-w-0 flex-1 font-medium">{tipText(lang, tip)}</span>
                    <span className="shrink-0 rounded-md bg-success-soft px-1.5 py-0.5 text-xs font-bold text-success-foreground">+{number(tip.points)}</span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}
      </div>

      {/* সব নিয়ম */}
      <section data-plan-rules className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card @xl:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-bold">{t.rules}</h2>
          <span className="text-xs text-muted">
            {t.updated}: {dateOf(plan.rulesUpdatedAt, lang)}
          </span>
        </div>
        {RULES[lang].map((section, index) => (
          <details key={section.key} open={index < 2} data-plan-rule={section.key} className="group rounded-xl border border-border bg-background/50 open:bg-surface">
            <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 font-semibold">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">{number(index + 1)}</span>
              <span className="min-w-0 flex-1">{section.title}</span>
              <span className="text-muted transition-transform group-open:rotate-90" aria-hidden="true">
                ›
              </span>
            </summary>
            <ul className="flex flex-col gap-2 px-4 pb-4 pl-14 text-sm leading-relaxed">
              {section.points.map((point) => (
                <li key={point} className="list-disc marker:text-primary">
                  {point}
                </li>
              ))}
            </ul>
          </details>
        ))}
        <p className="flex items-start gap-2 rounded-lg bg-info-soft/70 px-3 py-2.5 text-xs text-info-foreground">
          <Info className="mt-px h-4 w-4 shrink-0" aria-hidden="true" />
          {t.notice}
        </p>
      </section>

      {/* bKash payment এর ইতিহাস আর রসিদ */}
      {billing?.live && <PaymentHistory payments={paymentsData?.data ?? []} />}

      {/* PDF এর জন্য — পর্দার বাইরে, যে ভাষায় দেখছেন সেই ভাষায় */}
      <div className="pointer-events-none fixed top-0 -left-[10000px] w-[760px]" aria-hidden="true">
        <PdfSheet ref={sheetRef} title={`Grihox — ${t.title}`} subtitle={`${profile?.name ?? ""} · ${planName}`} watermark="Grihox" generatedLabel={t.generated} footerNote={`${t.updated}: ${dateOf(plan.rulesUpdatedAt, lang)}`}>
          <SheetSection title={t.yourPlan}>
            <SheetRows
              rows={[
                [t.yourPlan, planName],
                [t.vehicles, vehiclesText],
                [t.photos, photosText],
                [t.bids, bidsText],
              ]}
            />
          </SheetSection>
          {score && (
            <SheetSection title={`${t.yourScore}: ${number(score.score)}/${number(100)}`}>
              <SheetRows rows={[...score.parts.map((part) => [scoreText.parts[part.key], `${number(part.points)}/${number(part.max)}`]), ...(marks ? [[scoreText.marks(number(marks.count)), number(marks.points)]] : [])]} />
            </SheetSection>
          )}
          {RULES[lang].map((section, index) => (
            <SheetSection key={section.key} title={`${number(index + 1)}. ${section.title}`}>
              <ul className="flex list-disc flex-col gap-1 pl-5 text-sm">
                {section.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </SheetSection>
          ))}
        </PdfSheet>
      </div>
    </div>
  );
};

export default VehiclePlanPage;
