import { BadgeCheck, BarChart3, BookUser, Building2, FileText, FolderKanban, HardHat, Inbox, MessageSquareQuote, QrCode, Star, Users } from "lucide-react";
import WhyJoinPage from "@/components/forPage/WhyJoinPage";
import { readJson } from "@/lib/publicProvider";
import { PUBLIC_BILLING_PLANS } from "@/utils/url";

export const metadata = {
  title: "Grihox for engineers & builders — show your work, win projects",
  description: "Developers, contractors, architects, engineers and interior designers: show case-study projects, collect verified client reviews and answer people who are ready to build. 30 days free.",
  alternates: { canonical: "/for/engineers" },
};

const LABELS = {
  joinTip: "Why join as an engineer?",
  withGrihox: "With Grihox:",
  problemsEyebrow: "Sound familiar?",
  problemsTitle: "Great work deserves to be found",
  featuresEyebrow: "Built for construction professionals",
  featuresTitle: "Your portfolio, leads and clients in one place",
  featuresText: "For developer companies, contractors, architects, single engineers and interior design firms.",
  stepsEyebrow: "Get started",
  stepsTitle: "Your profile live today",
  pricingEyebrow: "Pricing",
  fullPricing: "See full pricing",
  faqTitle: "Questions engineers and builders ask",
};

const money = (amount) => `৳${Number(amount).toLocaleString("en-IN")}`;

// নতুন lead আর প্রকল্পের ছোট নমুনা — ছবি নয়
const LeadMock = () => (
  <div aria-hidden="true" data-engineer-mock className="rounded-3xl bg-linear-to-br from-sidebar to-sidebar-end p-4 shadow-2xl sm:p-6">
    <div className="rounded-2xl bg-background p-4">
      <p className="flex items-center gap-1.5 text-xs font-semibold text-primary">
        <Inbox className="h-4 w-4" />
        New lead · 12 min ago
      </p>
      <div className="mt-3 rounded-xl bg-surface p-4 shadow-card">
        <p className="font-bold">6-storey residential building</p>
        <p className="mt-0.5 text-sm text-muted">Bashundhara R/A · 5 katha · Turnkey · Starts in 3 months</p>
        <p className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground">
          <MessageSquareQuote className="h-4 w-4" />
          Send your response
        </p>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {[
          ["Profile views", "1,240"],
          ["Leads answered", "18"],
          ["Rating", "4.9 ★"],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl bg-surface p-3 shadow-card">
            <p className="text-[11px] text-muted">{label}</p>
            <p className="text-sm font-bold sm:text-base">{value}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between rounded-xl bg-surface px-3 py-2.5 text-sm shadow-card">
        <span className="font-medium">Green Valley Duplex · Completed</span>
        <span className="flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-xs font-semibold text-success-foreground">
          <BadgeCheck className="h-3.5 w-3.5" />
          Verified
        </span>
      </div>
    </div>
  </div>
);

// engineer আর নির্মাণ প্রতিষ্ঠানের জন্য কেন Grihox — দাম backend থেকে
export default async function ForEngineersPage() {
  const plans = await readJson(await fetch(PUBLIC_BILLING_PLANS, { next: { revalidate: 300 } })).catch(() => null);
  const engineer = plans?.products?.engineer;
  const pro = engineer?.plans?.pro?.price ?? { 1: 399, 12: 3990 };
  const business = engineer?.plans?.business?.price ?? { 1: 899, 12: 8990 };
  const trialDays = engineer?.trialDays ?? 30;

  const page = {
    key: "engineers",
    labels: LABELS,
    hero: {
      icon: HardHat,
      eyebrow: "For engineers & builders",
      title: "Show your best work. Win the projects you want.",
      text: "People ready to build come to Grihox to find developers, contractors, architects, engineers and interior designers. Show real projects, earn verified reviews, and answer their project posts directly.",
      image: "/images/for/engineers.jpg",
      primary: { label: "Join as an engineer", href: "/engineer/join" },
      secondary: { label: "See pricing", href: "/pricing?for=engineer" },
      ticks: [`${trialDays} days free`, "No commission", "Verified reviews only", "Individuals and companies"],
    },
    problems: [
      { before: "Your best projects live in a phone gallery nobody sees.", after: "every project becomes a case study with photos, size, cost, time taken and a video walk-through." },
      { before: "New clients only come through word of mouth.", after: "people who are ready to build post their project, and you answer the ones that fit." },
      { before: "Anyone can post a fake review, so good reviews don't mean much.", after: "only clients you invite from a real project can leave feedback, so your reviews carry weight." },
      { before: "Follow-ups with past clients get lost in calls and notebooks.", after: "a client book keeps every client, project and follow-up together." },
    ],
    features: [
      { icon: FolderKanban, title: "Project case studies", text: "Photos, floors, land and size, cost, months taken, the challenge and your solution — plus a video link." },
      { icon: Inbox, title: "Project leads", text: "People post what they want to build. Answer with your steps, cost and a short note." },
      { icon: MessageSquareQuote, title: "Saved replies", text: "Keep ready-made response templates, so answering a lead takes a minute." },
      { icon: Star, title: "Verified feedback", text: "Invite a client from a real project to rate you. No anonymous reviews." },
      { icon: BadgeCheck, title: "Verified badge", text: "Send your IEB, IAB or REHAB number and papers. Checked profiles get a ✓ badge." },
      { icon: Users, title: "Team showcase", text: "Show your engineers, architects and site managers with their roles." },
      { icon: BookUser, title: "Client book", text: "Every client with their projects, calls and follow-ups, in one list." },
      { icon: BarChart3, title: "Insights", text: "Profile views, calls, lead responses and wins — see what brings you work." },
      { icon: FileText, title: "Company brochure PDF", text: "A clean brochure of your company and best projects to share with clients." },
      { icon: QrCode, title: "Share & QR", text: "Your profile link and QR for your office board, visiting card or WhatsApp." },
      { icon: Building2, title: "Compare-ready", text: "Clients can compare firms side by side — a complete profile stands out." },
      { icon: HardHat, title: "Every kind of builder", text: "Developer (joint venture or turnkey), contractor, architect, engineer or interior design." },
    ],
    showcase: {
      eyebrow: "See it at a glance",
      title: "Leads, reviews and projects on one screen",
      text: "See new project posts near you, how your profile is doing, and which projects are verified.",
      points: ["New leads with location, size and timeline", "Views, responses and rating at a glance", "Verified projects that build trust"],
      visual: <LeadMock />,
    },
    steps: [
      { title: "Create your profile", text: "Choose your type — company, contractor, architect, engineer or interior — and your service area." },
      { title: "Add your projects", text: "Add a few finished projects with photos. These are what clients look at first." },
      { title: "Answer leads", text: "Respond to project posts that fit you, and invite past clients for verified feedback." },
    ],
    pricing: {
      title: "Start free. Pay when it pays off.",
      text: `${trialDays} days with every Pro feature. Pro for individuals, Business for companies.`,
      href: "/pricing?for=engineer",
      plans: [
        { name: "Free Trial", price: `${trialDays} days`, per: "free", points: ["Every Pro feature", "One trial per person"] },
        { name: "Free", price: "৳0", per: "forever", points: ["Listed in search", "1 project shown", "3 lead responses a month", "Clients send a request"] },
        { name: "Pro", badge: "For individuals", featured: true, price: money(pro["1"]), per: "/month", points: ["Call & WhatsApp from your profile", "20 projects, unlimited responses", "Pro badge, listed first", `12 months for ${money(pro["12"])}`] },
        { name: "Business", price: money(business["1"]), per: "/month", points: ["For firms and companies", "Unlimited projects", "Full team showcase and brochure PDF", "Verified company badge"] },
      ],
    },
    faq: [
      ["Does Grihox take a commission on projects?", "No. Clients contact you directly and pay you directly. You only pay for an optional monthly plan."],
      ["Who can review me?", "Only clients you invite from a real project. That keeps reviews honest and makes yours worth more."],
      ["How do I get the verified badge?", "Send your IEB, IAB or REHAB membership number (whichever fits your work) and supporting papers. Our team checks them and adds the ✓ badge."],
      ["We are a company with many engineers. Which plan?", "Business. It adds unlimited projects, the full team showcase, a company brochure PDF and the verified company badge."],
      ["What happens after the trial?", "You move to Free. You stay in search with 1 project shown and 3 lead responses a month, and clients reach you with a request instead of a direct call. Nothing is deleted."],
    ],
    cta: {
      image: "/images/home/bg-cta.jpg",
      title: "Let your work bring the next project",
      text: `${trialDays} days free with every Pro feature. No commission, ever.`,
      button: "Create your free profile",
    },
  };

  return <WhyJoinPage page={page} />;
}
