import LegalPage from "@/components/legal/LegalPage";

export const metadata = {
  title: "Refund & Cancellation Policy · Grihox",
  description: "How Grihox plan payments, cancellations and refunds work, including failed and duplicate bKash payments.",
  alternates: { canonical: "/refund" },
};

// ফেরতের সময়সীমা — ব্যবসার সিদ্ধান্ত, বদলাতে শুধু এখানে
const CHANGE_OF_MIND_DAYS = 3;
const REFUND_WORKING_DAYS = "7–10";

const SECTIONS = [
  {
    id: "what-you-pay",
    title: "What you pay for",
    paras: [
      "Grihox sells monthly plans (Pro and Business) for owners and providers, paid in advance with bKash for 1, 3, 6 or 12 months. Searching, To-Let, Buy & Sell browsing and contacting people are always free.",
      "Grihox never takes a commission on rent, sales, jobs or bookings, so we never hold or refund money paid between users.",
    ],
  },
  {
    id: "try-first",
    title: "Try before you pay",
    paras: ["Every new account gets a free trial with every feature, so you can be sure Grihox fits before paying anything. If you buy a plan during the trial, the remaining trial days are added on top."],
  },
  {
    id: "cancel",
    title: "Cancelling a plan",
    list: [
      "Plans do not renew automatically, so there is nothing to cancel — simply do not pay again when the plan ends.",
      "Your plan stays active until its end date. After that your account moves to the free plan and all your data is kept.",
    ],
  },
  {
    id: "full-refund",
    title: "When you get a full refund",
    list: [
      "Duplicate payment: you were charged twice for the same plan.",
      "Failed activation: bKash took the money but your plan did not start, and we cannot start it within 24 hours.",
      "Wrong amount: you were charged more than the price shown at checkout.",
      `Change of mind: you ask within ${CHANGE_OF_MIND_DAYS} days of your first-ever paid plan and have not used the paid features in a meaningful way.`,
    ],
  },
  {
    id: "no-refund",
    title: "When refunds are not given",
    list: [
      "Partly used time on a plan after the first purchase window.",
      "Renewals and extra houses or markets after they start.",
      "Accounts suspended for breaking our Terms & Conditions.",
      "Money paid between users — rent, salami, deposits, job or booking payments. Grihox does not handle these.",
    ],
  },
  {
    id: "how",
    title: "How to ask for a refund",
    list: [
      "Contact us using the details below, or open a support ticket from your dashboard.",
      "Include the bKash transaction ID, the date, the amount and your account email or phone.",
      "We reply within 2 working days. Approved refunds go back to the same bKash account within " + REFUND_WORKING_DAYS + " working days.",
    ],
  },
  {
    id: "failed",
    title: "Failed or stuck payments",
    paras: ["If a bKash payment was cut off or you are not sure it went through, check My Plan → Payment history first. Grihox checks uncertain payments with bKash automatically and starts your plan or marks the payment failed. If money left your wallet and nothing changed after 24 hours, contact us with the transaction ID."],
  },
];

export default function RefundPage() {
  return (
    <LegalPage
      pageKey="refund"
      title="Refund & Cancellation Policy"
      intro="Plans are prepaid, never renew by themselves, and every account can try everything free first."
      sections={SECTIONS}
      related={[
        { label: "Terms & Conditions", href: "/terms" },
        { label: "Privacy Policy", href: "/privacy" },
        { label: "Pricing", href: "/pricing" },
      ]}
    />
  );
}
