"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

// ============================================================
// দিন ধরে chart — এই সময় দাগ (সবুজ), আগের সময় দাগকাটা রেখা (নীল); একটাই অক্ষ
// রং বাছাই পরীক্ষা করা (রঙ-অন্ধ চোখেও আলাদা) — আর আকারও আলাদা (দাগ বনাম রেখা), তাই শুধু রঙে নির্ভর নয়
// ৯০ দিনে সপ্তাহ ধরে (১৩টা), নইলে দিন ধরে; ছুঁলে বা চাপলে সেই দিনের সংখ্যা
// ============================================================
const CURRENT = "#178a5f";
const PREVIOUS = "#7b8fd1";
// lang — engineer English, গাড়ি বাংলা
const TEXT = {
  en: { months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], number: String, metric: "Metric", now: "This period", before: "Previous period", previous: "previous", hint: "Hover or tap a bar to see the numbers", by: (size) => `by ${size === 1 ? "day" : "week"}`, period: "Period" },
  bn: { months: ["জানু", "ফেব্রু", "মার্চ", "এপ্রি", "মে", "জুন", "জুলা", "আগ", "সেপ্টে", "অক্টো", "নভে", "ডিসে"], number: toBanglaNumber, metric: "কী দেখাবে", now: "এই সময়", before: "আগের সময়", previous: "আগে", hint: "দাগ ছুঁলে বা চাপলে সংখ্যা দেখাবে", by: (size) => `— ${size === 1 ? "দিন" : "সপ্তাহ"} ধরে`, period: "সময়" },
};

// ৯০ দিন → শেষ থেকে ৭ দিন করে
const bucketsOf = (rows, size, text) => {
  const dayLabel = (day) => text.number(`${Number(day.slice(8, 10))} ${text.months[Number(day.slice(5, 7)) - 1]}`);
  if (size === 1) return rows.map((row) => ({ label: dayLabel(row.day), rows: [row] }));
  const buckets = [];
  for (let end = rows.length; end > 0; end -= size) {
    const part = rows.slice(Math.max(0, end - size), end);
    buckets.unshift({ label: `${dayLabel(part[0].day)} – ${dayLabel(part[part.length - 1].day)}`, rows: part });
  }
  return buckets;
};
const total = (rows, metric) => rows.reduce((sum, row) => sum + row[metric], 0);
const niceMax = (value) => {
  if (value <= 4) return 4;
  const step = 10 ** Math.floor(Math.log10(value));
  return Math.ceil(value / step) * step;
};

// metrics — [{ key, label, short (ছোট পর্দায়), unit }]
const InsightsChart = ({ series, metrics, days, lang = "en" }) => {
  const text = TEXT[lang];
  const [metric, setMetric] = useState(metrics[0].key);
  const [active, setActive] = useState(null);
  const size = days > 30 ? 7 : 1;
  const current = bucketsOf(series.current, size, text).map((bucket) => ({ label: bucket.label, value: total(bucket.rows, metric) }));
  const previous = bucketsOf(series.previous, size, text).map((bucket) => total(bucket.rows, metric));
  const max = niceMax(Math.max(1, ...current.map(({ value }) => value), ...previous));
  const unit = metrics.find(({ key }) => key === metric).unit;
  const shown = active !== null ? current[active] : null;
  const count = current.length;
  // আগের সময়ের রেখা — প্রতিটা কলামের মাঝখানে
  const line = previous.map((value, index) => `${((index + 0.5) / count) * 100},${100 - (value / max) * 100}`).join(" ");

  return (
    <div data-insights-chart className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div role="group" aria-label={text.metric} className="flex rounded-lg border border-primary/15 bg-primary-soft/70 p-0.5">
          {metrics.map(({ key, label, short }) => (
            <button key={key} type="button" aria-pressed={metric === key} data-chart-metric={key} onClick={() => setMetric(key)} className={cn("min-h-9 rounded-md px-3 text-xs font-semibold transition-colors", metric === key ? "bg-primary text-primary-foreground" : "text-primary/75 hover:text-primary")}>
              <span className="@lg:hidden">{short ?? label}</span>
              <span className="hidden @lg:inline">{label}</span>
            </button>
          ))}
        </div>
        {/* legend — রং ছাড়াও আকার দিয়ে চেনা */}
        <div className="flex items-center gap-4 text-xs text-muted">
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-2 rounded-t-[3px]" style={{ backgroundColor: CURRENT }} aria-hidden="true" />
            {text.now}
          </span>
          <span className="flex items-center gap-1.5">
            <svg width="18" height="6" aria-hidden="true">
              <line x1="0" y1="3" x2="18" y2="3" stroke={PREVIOUS} strokeWidth="2" strokeDasharray="4 3" />
            </svg>
            {text.before}
          </span>
        </div>
      </div>

      <p className="min-h-5 text-sm text-muted" aria-live="polite">
        {shown ? (
          <>
            <span className="font-semibold text-foreground">{shown.label}</span> · {text.number(shown.value)} {unit} · {text.previous} {text.number(previous[active])}
          </>
        ) : (
          text.hint
        )}
      </p>

      <div className="flex gap-2">
        {/* অক্ষ — হালকা, ০, মাঝামাঝি, সর্বোচ্চ */}
        <div className="flex h-44 flex-col justify-between py-0 text-right text-[11px] text-muted tabular-nums" aria-hidden="true">
          <span>{text.number(max)}</span>
          <span>{text.number(max / 2)}</span>
          <span>{text.number(0)}</span>
        </div>
        <div className="relative h-44 min-w-0 flex-1" onMouseLeave={() => setActive(null)}>
          <div className="pointer-events-none absolute inset-0 flex flex-col justify-between" aria-hidden="true">
            <span className="border-t border-dashed border-border" />
            <span className="border-t border-dashed border-border" />
            <span className="border-t border-border" />
          </div>
          <div className="absolute inset-0 flex items-end gap-0.5">
            {current.map((bucket, index) => (
              <button key={bucket.label} type="button" aria-label={`${bucket.label}: ${text.number(bucket.value)} ${unit}, ${text.previous} ${text.number(previous[index])}`} onMouseEnter={() => setActive(index)} onFocus={() => setActive(index)} onClick={() => setActive(index)} className="group flex h-full min-w-0 flex-1 items-end">
                <span className={cn("block w-full rounded-t-[4px] transition-opacity", active !== null && active !== index && "opacity-50", bucket.value === 0 && "opacity-0")} style={{ height: `${Math.max(2, (bucket.value / max) * 100)}%`, backgroundColor: CURRENT }} />
              </button>
            ))}
          </div>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
            <polyline points={line} fill="none" stroke={PREVIOUS} strokeWidth="2" strokeDasharray="5 4" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
      <div className="flex justify-between pl-7 text-[11px] text-muted">
        <span>{current[0]?.label}</span>
        <span>{current[count - 1]?.label}</span>
      </div>

      {/* পর্দা পড়ার যন্ত্রের জন্য — একই সংখ্যা table এ */}
      <table className="sr-only">
        <caption>{metrics.find(({ key }) => key === metric).label} {text.by(size)}</caption>
        <thead>
          <tr>
            <th scope="col">{text.period}</th>
            <th scope="col">{text.now}</th>
            <th scope="col">{text.before}</th>
          </tr>
        </thead>
        <tbody>
          {current.map((bucket, index) => (
            <tr key={bucket.label}>
              <th scope="row">{bucket.label}</th>
              <td>{bucket.value}</td>
              <td>{previous[index]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default InsightsChart;
