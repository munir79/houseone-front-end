import LegalPage from "@/components/legal/LegalPage";

export const metadata = {
  title: "Privacy Policy · Grihox",
  description: "What information Grihox collects, how it is used, what is shown publicly, who it is shared with, and the choices you have.",
  alternates: { canonical: "/privacy" },
};

const SECTIONS = [
  {
    id: "who-we-are",
    title: "Who we are",
    paras: [
      "Grihox is an online platform in Bangladesh. It helps house owners, market owners and shop owner samity manage their property, helps people find homes to rent and property to buy, and connects people with mistri, pickup and truck owners, engineers and builders.",
      "This policy explains what information we collect when you use Grihox, why we collect it, and what you can do about it. By using Grihox you agree to this policy.",
    ],
  },
  {
    id: "what-we-collect",
    title: "Information we collect",
    list: [
      "Account details: your name, email, phone number and a password. Passwords are stored only in a scrambled (hashed) form — we cannot read them.",
      "Property records (owners): houses, markets, flats and shops, tenants and traders, rent, bills, payments, expenses and contracts that you enter.",
      "Tenant and trader forms: the details a tenant or trader fills in when you send them a form link, such as their name, phone, NID, family members or trade licence.",
      "Samity records: shops, members, fees, the fund, expenses, notices and the committee.",
      "Provider profiles: your work types, service area, photos of your work, vehicles, projects and team, and any documents you send for verification.",
      "Posts and requests: To-Let ads, Buy & Sell posts, job posts, booking requests and the bids or responses on them.",
      "Location: the area you choose for a post or a search. We store post locations only roughly, never your exact address. Your device location is used only when you tap the location button.",
      "Payments: when you buy a plan, bKash handles the payment. We keep the transaction ID, amount, plan and date — never your bKash PIN or full wallet details.",
      "Support: messages and screenshots you send to our support team.",
      "Usage: pages viewed and buttons tapped (such as Call or WhatsApp) so we can count views and contacts. To count each person once, your browser keeps a random ID; we do not use it for advertising.",
    ],
  },
  {
    id: "how-we-use",
    title: "How we use it",
    list: [
      "To run Grihox: keep your records, make bills and receipts, show your posts and profile, and send notifications and emails.",
      "To connect people: show your post or profile in search, and share your phone number with someone who taps Call or WhatsApp.",
      "To keep Grihox safe: check verification documents, review reports of fake posts, and stop abuse.",
      "To run plans and payments: start trials, apply plan limits and keep payment records and receipts.",
      "To improve Grihox: understand which features are used, using totals rather than individual tracking.",
    ],
    after: ["We do not sell your personal information, and we do not show third-party advertising based on it."],
  },
  {
    id: "what-is-public",
    title: "What other people can see",
    list: [
      "To-Let ads, Buy & Sell posts, job posts and provider profiles are public, including their photos, area and description.",
      "Phone numbers on posts and profiles stay hidden until someone taps Call or WhatsApp. Each tap is counted so the owner can see the interest.",
      "Ratings and reviews are public on provider profiles. Only people who actually contacted a provider can leave one.",
      "A samity view link shows totals only — the fund, monthly income and expenses, the committee and notices. It never shows anyone's dues, phone numbers or who holds the money.",
      "Your property records, tenants, bills, payments and support messages are private. They are seen only by you and the people you give access to.",
    ],
  },
  {
    id: "sharing",
    title: "Who we share it with",
    paras: ["We share information only with services that help us run Grihox, and only what they need:"],
    list: [
      "Hosting and database providers that store Grihox data.",
      "Cloudinary, which stores the photos and files you upload.",
      "Our email provider, which delivers emails such as sign-in codes and reminders.",
      "bKash, which processes plan payments.",
      "Map and place-search services (OpenStreetMap and Photon), which receive the place name you type when you search for an area.",
    ],
    after: ["We may also share information when the law requires it, or to protect the safety of our users."],
  },
  {
    id: "retention",
    title: "How long we keep it",
    list: [
      "Your account and records stay while your account is active. Moving to a free plan never deletes your data.",
      "Posts end after their time (for example, 60 days for Buy & Sell posts) but are kept so you can renew them.",
      "The activity log on shared or family-access properties keeps 2 months of history.",
      "View and contact counts are kept for up to 180 days.",
      "Payment records and receipts are kept as long as the law requires.",
    ],
  },
  {
    id: "security",
    title: "How we protect it",
    paras: [
      "Grihox uses encrypted connections (HTTPS), stores passwords only in hashed form, encrypts sensitive codes, and limits how often pages can be requested to stop abuse. Only the people you give access to can see your private records.",
      "No system is perfectly secure. Keep your password private and tell us at once if you think your account has been misused.",
    ],
  },
  {
    id: "your-choices",
    title: "Your choices",
    list: [
      "See and change your profile, posts and records at any time from your dashboard.",
      "Turn email notifications on or off in Settings.",
      "End or delete a post whenever you want.",
      "Ask us to delete your account and its data by contacting us below. Some payment records may need to be kept by law.",
    ],
  },
  {
    id: "children",
    title: "Children",
    paras: ["Grihox is for adults. You must be 18 or older to create an account. We do not knowingly collect information from children."],
  },
  {
    id: "changes",
    title: "Changes to this policy",
    paras: ["We may update this policy as Grihox grows. When we make an important change, we will tell you in the app or by email before it takes effect. The date at the top shows the latest version."],
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      pageKey="privacy"
      title="Privacy Policy"
      intro="We keep this simple: what we collect, why, what other people can see, and what you can do about it."
      sections={SECTIONS}
      related={[
        { label: "Terms & Conditions", href: "/terms" },
        { label: "Refund Policy", href: "/refund" },
      ]}
    />
  );
}
