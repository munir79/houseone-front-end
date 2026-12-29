import { MessageCircle } from "lucide-react";

// Dashboard এর ছোট নমুনা — ছবি নয়, তাই সবসময় পরিষ্কার; home আর মালিকের পাতায়
const DashboardMock = () => (
  <div aria-hidden="true" data-dashboard-mock className="rounded-3xl bg-linear-to-br from-sidebar to-sidebar-end p-4 shadow-2xl sm:p-6">
    <div className="rounded-2xl bg-background p-4">
      <p className="text-xs font-semibold text-muted">This month · Lake View House</p>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {[
          ["Collected", "৳1,42,000", "text-success-foreground"],
          ["Due", "৳18,500", "text-warning-foreground"],
          ["Flats", "12", "text-foreground"],
        ].map(([label, value, tone]) => (
          <div key={label} className="rounded-xl bg-surface p-3 shadow-card">
            <p className="text-[11px] text-muted">{label}</p>
            <p className={`text-sm font-bold sm:text-base ${tone}`}>{value}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-chart-track">
        <div className="h-full w-[88%] rounded-full bg-primary" />
      </div>
      <ul className="mt-3 flex flex-col gap-2">
        {[
          ["Flat 2A · Rahim", "Paid", "bg-success-soft text-success-foreground"],
          ["Flat 3B · Karim", "Part paid", "bg-warning-soft text-warning-foreground"],
          ["Flat 4C · Nasrin", "Paid", "bg-success-soft text-success-foreground"],
        ].map(([name, status, tone]) => (
          <li key={name} className="flex items-center justify-between rounded-xl bg-surface px-3 py-2.5 text-sm shadow-card">
            <span className="font-medium">{name}</span>
            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${tone}`}>{status}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-accent px-3 py-2 text-xs font-semibold text-accent-foreground">
        <MessageCircle className="h-4 w-4" />
        Receipt sent on WhatsApp
      </p>
    </div>
  </div>
);

export default DashboardMock;
