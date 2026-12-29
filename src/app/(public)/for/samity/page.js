import { BookOpen, ClipboardList, Eye, FileText, Landmark, Megaphone, ReceiptText, Repeat, Store, Users, Wallet, Receipt } from "lucide-react";
import WhyJoinPage from "@/components/forPage/WhyJoinPage";

export const metadata = {
  title: "Grihox for shop owner samity — fees, fund, notices and committee",
  description: "Run a shop owner samity in the open: member fees with receipts, the fund and expenses, notices with files, monthly and yearly PDF reports, and a view-only link for every member.",
  alternates: { canonical: "/for/samity" },
};

const LABELS = {
  joinTip: "Why start your samity here?",
  withGrihox: "With Grihox:",
  problemsEyebrow: "Sound familiar?",
  problemsTitle: "Trust in a samity starts with clear accounts",
  featuresEyebrow: "Made for samity committees",
  featuresTitle: "Every taka of the fund, open to members",
  featuresText: "The committee does the work. Every member can see the fund — without seeing anyone's private dues.",
  stepsEyebrow: "Get started",
  stepsTitle: "Set up your samity in three steps",
  pricingEyebrow: "Pricing",
  fullPricing: "See all pricing",
  faqTitle: "Questions samity committees ask",
};

// সমিতির হিসাবের ছোট নমুনা — ছবি নয়
const SamityMock = () => (
  <div aria-hidden="true" data-samity-mock className="rounded-3xl bg-linear-to-br from-sidebar to-sidebar-end p-4 shadow-2xl sm:p-6">
    <div className="rounded-2xl bg-background p-4">
      <p className="text-xs font-semibold text-muted">New Market Shop Owners Samity</p>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {[
          ["Total fund", "৳3,25,400", "text-success-foreground"],
          ["This month in", "৳48,000", "text-foreground"],
          ["Spent", "৳12,500", "text-warning-foreground"],
        ].map(([label, value, tone]) => (
          <div key={label} className="rounded-xl bg-surface p-3 shadow-card">
            <p className="text-[11px] text-muted">{label}</p>
            <p className={`text-sm font-bold sm:text-base ${tone}`}>{value}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 rounded-xl bg-surface p-3 shadow-card">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold">Fees collected</span>
          <span className="text-muted">96 of 120 shops · 80%</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-chart-track">
          <div className="h-full w-[80%] rounded-full bg-primary" />
        </div>
      </div>
      <div className="mt-3 flex items-start gap-2 rounded-xl bg-warning-soft px-3 py-2.5 text-sm text-warning-foreground">
        <Megaphone className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          <span className="font-semibold">Urgent notice · </span>
          General meeting on Friday, 4pm
        </span>
      </div>
      <ul className="mt-3 flex flex-col gap-2">
        {[
          ["President", "Abdul Karim"],
          ["Secretary", "Mizanur Rahman"],
        ].map(([role, name]) => (
          <li key={role} className="flex items-center justify-between rounded-xl bg-surface px-3 py-2.5 text-sm shadow-card">
            <span className="font-medium">{name}</span>
            <span className="rounded-full bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary">{role}</span>
          </li>
        ))}
      </ul>
    </div>
  </div>
);

// দোকান মালিক সমিতির জন্য কেন Grihox — সমিতির দাম এখনো ঠিক হয়নি, তাই "এখন বিনা পয়সায়"
export default function ForSamityPage() {
  const page = {
    key: "samity",
    labels: LABELS,
    hero: {
      icon: Landmark,
      eyebrow: "For shop owner samity",
      title: "A samity every member can trust",
      text: "Collect member fees with receipts, keep the fund and every expense in order, send notices, and give every member a view-only link to the accounts.",
      image: "/images/for/samity.jpg",
      primary: { label: "Start your samity", href: "/register?as=owner" },
      secondary: { label: "Questions? Visit Help", href: "/help" },
      ticks: ["Free to use today", "Bangla reports and receipts", "History is never deleted"],
    },
    problems: [
      { before: "Members ask where the fund money went, and the answer is a notebook.", after: "every fee and expense is recorded, and members see the fund and monthly totals on a view link." },
      { before: "Receipts are torn from a book, and copies go missing.", after: "every fee gets a receipt with a QR code that anyone can check." },
      { before: "When the committee changes, the accounts are hard to hand over.", after: "the accounts stay with the samity. A new committee picks up where the old one stopped." },
      { before: "A shop changes hands and old dues get mixed up with the new owner.", after: "remove the old owner and add the new one. Old dues stay in the old owner's name." },
    ],
    features: [
      { icon: Users, title: "Committee and roles", text: "President, secretary, cashier and more — each with only the permissions they need." },
      { icon: Store, title: "Shops and members", text: "Every shop with its owner and occupant, and a full history of who held it when." },
      { icon: ReceiptText, title: "Member fees", text: "Monthly fees and special levies, with full or part payment and a receipt for each." },
      { icon: Wallet, title: "Fund and accounts", text: "Cash, bank and bKash places, with transfers between them — always balanced." },
      { icon: Receipt, title: "Expenses", text: "Every expense by category, so members see where the money goes." },
      { icon: Megaphone, title: "Notices", text: "Normal or urgent, with PDF or photo files. Pin important ones. Share on WhatsApp." },
      { icon: Eye, title: "View link for members", text: "A read-only page with the fund, monthly totals and notices. No private dues or phone numbers." },
      { icon: FileText, title: "PDF reports", text: "Month and year reports in Bangla, with signature lines and a QR code." },
      { icon: ClipboardList, title: "Shop statements", text: "Each shop owner can get their own statement and a private link to it." },
      { icon: Repeat, title: "Shop handover", text: "Move out the old owner, add the new one. Receipts keep the right names." },
      { icon: BookOpen, title: "Work log", text: "Who recorded or changed what, with names — kept for the committee." },
      { icon: Landmark, title: "Nothing is lost", text: "Hidden notices and old records stay in the log, so the history is complete." },
    ],
    showcase: {
      eyebrow: "See it at a glance",
      title: "The samity's accounts, clear to everyone",
      text: "The committee sees everything. Members see the fund, the monthly totals and the notices — enough to trust, nothing private.",
      points: ["Total fund and this month's income and spending", "How many shops have paid this month", "Urgent notices and the committee, in one place"],
      visual: <SamityMock />,
    },
    steps: [
      { title: "Create the samity", text: "Name, market and committee. Add the committee members and choose what each can do." },
      { title: "Add shops and fees", text: "List the shops with owners and occupants, then set the monthly fee." },
      { title: "Collect and share", text: "Take fees with receipts, record expenses, and send members the view link." },
    ],
    pricing: {
      title: "Free to use today",
      text: "The samity space is free while we grow it with committees like yours.",
      href: "/pricing",
      plans: [{ name: "Samity", featured: true, price: "৳0", per: "for now", points: ["Unlimited shops and members", "Every feature, including PDF reports", "If a paid plan ever comes, every samity is told well before"] }],
    },
    faq: [
      ["Can members see each other's dues?", "No. The view link shows the total fund, monthly totals, expenses by category, the committee and notices. It never shows anyone's dues, phone numbers, or who holds the cash."],
      ["What if the committee changes?", "Add the new committee members and remove the old ones. The accounts, receipts and history stay with the samity."],
      ["Do shop owners need an account?", "No. They get receipts and their own statement as links, and can open the view link on any phone."],
      ["Can we use bKash for the fund?", "Yes. Keep cash, bank and bKash as separate places, and record transfers between them."],
      ["Is everything in Bangla?", "Yes. Samity pages, receipts and PDF reports are in Bangla, with Bangla numbers."],
    ],
    cta: {
      image: "/images/home/bg-cta.jpg",
      title: "Give your members clear accounts",
      text: "Start your samity today — free to use, in Bangla.",
      button: "Start your samity",
    },
  };

  return <WhyJoinPage page={page} />;
}
