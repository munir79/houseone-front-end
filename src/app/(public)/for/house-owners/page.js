import { BadgeDollarSign, BarChart3, Building2, ClipboardList, FileSignature, History, KeyRound, Megaphone, MessageCircle, Receipt, Users, Wallet } from "lucide-react";
import WhyJoinPage from "@/components/forPage/WhyJoinPage";
import DashboardMock from "@/components/home/DashboardMock";
import { readJson } from "@/lib/publicProvider";
import { PUBLIC_BILLING_PLANS } from "@/utils/url";

export const metadata = {
  title: "Grihox for house owners — rent, bills and tenants in one place",
  description: "Keep every flat, tenant, bill and receipt in order. Send receipts on WhatsApp, post To-Let ads, and see who paid this month. 80 days free.",
  alternates: { canonical: "/for/house-owners" },
};

const LABELS = {
  joinTip: "Why join as a house owner?",
  withGrihox: "With Grihox:",
  problemsEyebrow: "Sound familiar?",
  problemsTitle: "Running a house shouldn't feel like a second job",
  featuresEyebrow: "Everything you need",
  featuresTitle: "Built for Bangladeshi house owners",
  featuresText: "From a 4-flat house to a 10-storey building — every tool works on your phone.",
  stepsEyebrow: "Get started",
  stepsTitle: "Ready in 10 minutes",
  pricingEyebrow: "Pricing",
  fullPricing: "See full pricing",
  faqTitle: "Questions house owners ask",
};

const money = (amount) => `৳${Number(amount).toLocaleString("en-IN")}`;

// বাড়ির মালিকের জন্য কেন Grihox — দাম backend থেকে
export default async function ForHouseOwnersPage() {
  const plans = await readJson(await fetch(PUBLIC_BILLING_PLANS, { next: { revalidate: 300 } })).catch(() => null);
  const house = plans?.products?.house;
  const trial = house?.plans?.trial ?? { places: 2, units: 15 };
  const free = house?.plans?.free ?? { places: 1, units: 4 };
  const pro = house?.plans?.pro ?? { places: 5, price: { 1: 299, 12: 2990 }, extraPrice: { 1: 50 } };
  const trialDays = house?.trialDays ?? 80;

  const page = {
    key: "house-owners",
    labels: LABELS,
    hero: {
      icon: Building2,
      eyebrow: "For house owners",
      title: "Your flats, tenants and rent — finally in one place",
      text: "Stop writing rent in a notebook and chasing tenants for receipts. Grihox keeps every flat, tenant, bill and payment in order, and sends receipts on WhatsApp for you.",
      image: "/images/for/house-owners.jpg",
      primary: { label: "Join as a house owner", href: "/register?as=owner" },
      secondary: { label: "See pricing", href: "/pricing?for=house" },
      ticks: [`${trialDays} days free`, "No card needed", "Works on your phone", "Your data is never deleted"],
    },
    problems: [
      { before: "Rent is written in a notebook, and you can't tell who still owes this month.", after: "every flat shows paid, part paid or due — with the amount — on one screen." },
      { before: "Writing bills and receipts by hand every month takes hours.", after: "make every bill in one tap and send receipts on WhatsApp." },
      { before: "A flat stays empty for weeks while you look for a tenant.", after: "post a free To-Let ad in a minute. Tenants call or WhatsApp you directly." },
      { before: "Tenant papers, NID copies and agreements are lost in files.", after: "tenants fill an online form, and the agreement is saved with their profile." },
    ],
    features: [
      { icon: Building2, title: "Flats and floors", text: "Add your house once — floors and flats are created for you, each with its own rent." },
      { icon: Users, title: "Tenants", text: "Family, bachelor or sublet. See who lives where, since when, and the advance they paid." },
      { icon: Wallet, title: "Rent tracking", text: "Paid, part paid or due, every month. Record full or part payments as they come in." },
      { icon: ClipboardList, title: "One-tap bills", text: "Rent and monthly charges for every flat — all the month’s bills made together." },
      { icon: MessageCircle, title: "WhatsApp receipts", text: "Send a clean receipt link on WhatsApp. Tenants open it on any phone." },
      { icon: FileSignature, title: "Online tenant form", text: "Send a link. The tenant fills in their own details and family, and you check and approve." },
      { icon: Receipt, title: "Expenses", text: "Repairs, salaries and bills you pay — see what each house really earns." },
      { icon: BarChart3, title: "Reports and PDF", text: "Income, dues and expenses by month or year. Download or share as PDF." },
      { icon: Megaphone, title: "Free To-Let ads", text: "Post a vacant flat with photos. It closes by itself when you add the new tenant." },
      { icon: BadgeDollarSign, title: "Buy & Sell", text: "Selling land, a flat or the whole building? Post it — buyers call you directly." },
      { icon: KeyRound, title: "Co-owners and family", text: "Share a house with partners, each with their share, or give family view or work access." },
      { icon: History, title: "Activity log", text: "On shared houses, see who added a payment or changed a bill — with names." },
    ],
    showcase: {
      eyebrow: "See it at a glance",
      title: "Know exactly where your rent stands",
      text: "Open the app and see this month in seconds — what came in, what is still due, and who to remind.",
      points: ["Collected and due for this month, per house", "A clear list of who paid and who didn't", "Receipts sent on WhatsApp with one tap"],
      visual: <DashboardMock />,
    },
    steps: [
      { title: "Add your house", text: "Name, area and floors. Grihox creates the flat list for you — change any flat later." },
      { title: "Add your tenants", text: "Type them in, or send the online form link and let tenants fill it." },
      { title: "Bill and collect", text: "Make all bills in one tap each month, record payments, and send receipts on WhatsApp." },
    ],
    pricing: {
      title: "Start free. Pay only when you grow.",
      text: "Every feature is included in every plan. You only pay for more houses and flats.",
      href: "/pricing?for=house",
      plans: [
        { name: "Free Trial", price: `${trialDays} days`, per: "free", points: [`Up to ${trial.places} houses`, `Up to ${trial.units} flats in each`, "Every feature included"] },
        { name: "Free", price: "৳0", per: "forever", points: [`${free.places} house with up to ${free.units} flats`, "Every feature included", "2 property sell posts (lifetime)"] },
        { name: "Pro", badge: "Most popular", featured: true, price: money(pro.price["1"]), per: "/month", points: [`Up to ${pro.places} houses, unlimited flats`, `+${money(pro.extraPrice?.["1"] ?? 50)} a month for each extra house`, "40 property sell posts a month", `12 months for ${money(pro.price["12"])}`] },
      ],
    },
    faq: [
      ["Do my tenants need to install anything?", "No. Tenants get receipts and the online form as links. They open them on any phone, without an account."],
      ["What happens when the free trial ends?", `You move to Free: 1 house with up to ${free.units} flats keeps working. The rest stay visible but marked "Outside your plan" until you get Pro. Nothing is ever deleted.`],
      ["Can my family or a co-owner use it too?", "Yes. Add co-owners with their share, or give family members view-only or view-and-work access. Only the owner who added the house pays."],
      ["Is my data safe?", "Your rent records are private to you and the people you give access to. We never sell your data."],
      ["How do I pay for Pro?", "With bKash, from the My Plan page. You pay on bKash's own page — we never see your PIN."],
    ],
    cta: {
      image: "/images/home/bg-cta.jpg",
      title: "Run your house the easy way",
      text: `Join free today — ${trialDays} days with every feature, no card needed.`,
      button: "Create your free account",
    },
  };

  return <WhyJoinPage page={page} />;
}
