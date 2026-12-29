// খোঁজার নম্বর — গোল চিহ্ন
// size — "md" (dashboard) বা "lg" (Plan & Rules)
const ScoreRing = ({ score, size = "md" }) => {
  const radius = 34;
  const length = 2 * Math.PI * radius;
  return (
    <span className={size === "lg" ? "relative flex h-32 w-32 shrink-0 items-center justify-center" : "relative flex h-22 w-22 shrink-0 items-center justify-center"}>
      <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="40" cy="40" r={radius} fill="none" strokeWidth="8" className="stroke-chart-track" />
        <circle cx="40" cy="40" r={radius} fill="none" strokeWidth="8" strokeLinecap="round" strokeDasharray={length} strokeDashoffset={length * (1 - score / 100)} className="stroke-primary transition-[stroke-dashoffset] duration-700" />
      </svg>
      <span className="absolute flex flex-col items-center">
        <span className={size === "lg" ? "text-4xl leading-none font-bold tabular-nums" : "text-2xl leading-none font-bold tabular-nums"}>{score}</span>
        <span className="text-[11px] text-muted">/ 100</span>
      </span>
    </span>
  );
};

export default ScoreRing;
