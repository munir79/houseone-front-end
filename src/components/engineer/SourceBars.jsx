import { FolderKanban, GitCompareArrows, Search, UserRound, Users } from "lucide-react";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

// নম্বর কোথা থেকে — একই রঙের দাগ (তুলনা দৈর্ঘ্যে), পাশে সংখ্যা আর ভাগ
// lang — engineer English, গাড়ি বাংলা; keys — কোন উৎসগুলো দেখাবে (গাড়িতে প্রকল্প বা দল নেই)
const SOURCES = [
  { key: "profile", label: "Profile page", labelBn: "প্রোফাইল পাতা", icon: UserRound },
  { key: "project", label: "Project pages", labelBn: "প্রকল্পের পাতা", icon: FolderKanban },
  { key: "search", label: "Search results", labelBn: "খোঁজার তালিকা", icon: Search },
  { key: "compare", label: "Compare", labelBn: "তুলনা", icon: GitCompareArrows },
  { key: "team", label: "Team page", labelBn: "দলের পাতা", icon: Users },
];

const SourceBars = ({ sources, lang = "en", keys = null }) => {
  const shown = keys ? SOURCES.filter(({ key }) => keys.includes(key)) : SOURCES;
  const number = lang === "bn" ? toBanglaNumber : String;
  const total = shown.reduce((sum, { key }) => sum + (sources?.[key] ?? 0), 0);
  if (!total) return <p className="text-sm text-muted">{lang === "bn" ? "এই সময়ে এখনো কেউ নম্বর দেখেননি।" : "No number views yet in this period."}</p>;
  const top = Math.max(...shown.map(({ key }) => sources[key] ?? 0));
  return (
    <ul data-source-bars className="flex flex-col gap-2.5">
      {shown.map(({ key, label, labelBn, icon: Icon }) => {
        const count = sources[key] ?? 0;
        return (
          <li key={key} data-source={key} className="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)_auto] items-center gap-3 text-sm">
            <span className="flex min-w-0 items-center gap-1.5 truncate font-medium">
              <Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span className="truncate">{lang === "bn" ? labelBn : label}</span>
            </span>
            <span className="block h-2.5 overflow-hidden rounded-full bg-chart-track/50" aria-hidden="true">
              <span className="block h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${count ? Math.max(4, (count / top) * 100) : 0}%` }} />
            </span>
            <span className="w-20 text-right text-xs text-muted tabular-nums">
              <span className="font-bold text-foreground">{number(count)}</span> · {number(Math.round((count / total) * 100))}%
            </span>
          </li>
        );
      })}
    </ul>
  );
};

export default SourceBars;
