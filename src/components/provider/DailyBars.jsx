"use client";

import { useState } from "react";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

const MONTHS = ["জানু", "ফেব্রু", "মার্চ", "এপ্রি", "মে", "জুন", "জুলা", "আগ", "সেপ্টে", "অক্টো", "নভে", "ডিসে"];
const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// "2026-11-23" → "২৩ নভে"; English portal এ "23 Nov"
export const dayLabel = (day, lang) => {
  const date = Number(day.slice(8, 10));
  const month = Number(day.slice(5, 7)) - 1;
  return lang === "en" ? `${date} ${MONTHS_EN[month]}` : `${toBanglaNumber(date)} ${MONTHS[month]}`;
};

// ৩০ দিনের ছোট bar chart — একটাই রং; ছুঁলে বা চাপলে সেদিনের সংখ্যা
const DailyBars = ({ days, field, unit, lang }) => {
  const number = (value) => (lang === "en" ? value : toBanglaNumber(value));
  const [active, setActive] = useState(null);
  const max = Math.max(1, ...days.map((row) => row[field]));
  const shown = active !== null ? days[active] : null;

  return (
    <div data-daily-bars className="flex flex-col gap-2">
      <p className="min-h-5 text-sm text-muted" aria-live="polite">
        {shown ? (
          <>
            <span className="font-semibold text-foreground">{dayLabel(shown.day, lang)}</span> · {number(shown[field])} {unit}
          </>
        ) : (
          lang === "en" ? "Hover or tap a day" : "দিনের উপর আঙুল রাখুন বা চাপুন"
        )}
      </p>
      <div className="flex h-36 items-end gap-0.5 border-b border-border" onMouseLeave={() => setActive(null)}>
        {days.map((row, index) => (
          <button
            key={row.day}
            type="button"
            aria-label={`${dayLabel(row.day, lang)}: ${number(row[field])} ${unit}`}
            onMouseEnter={() => setActive(index)}
            onFocus={() => setActive(index)}
            onClick={() => setActive(index)}
            className="group flex h-full min-w-0 flex-1 items-end"
          >
            <span
              className={`block w-full rounded-t-sm transition-colors ${active === index ? "bg-primary-hover" : "bg-primary"} ${row[field] === 0 ? "opacity-0" : ""}`}
              style={{ height: `${Math.max(2, (row[field] / max) * 100)}%` }}
            />
          </button>
        ))}
      </div>
      <div className="flex justify-between text-xs text-muted">
        <span>{dayLabel(days[0].day, lang)}</span>
        <span>{lang === "en" ? "Today" : "আজ"}</span>
      </div>
    </div>
  );
};

export default DailyBars;
