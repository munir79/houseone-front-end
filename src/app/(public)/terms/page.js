import LegalPage from "@/components/legal/LegalPage";

export const metadata = {
  title: "Terms & Conditions · Grihox",
  description: "The rules for using Grihox: accounts, posts, provider profiles, ratings, plans and payments, and our responsibilities.",
  alternates: { canonical: "/terms" },
};

const SECTIONS = [
  {
    id: "agreement",
    title: "Agreeing to these terms",
    paras: ["These terms are an agreement between you and Grihox. By creating an account or using Grihox, you agree to them. If you do not agree, please do not use Grihox."],
  },
  {
    id: "what-grihox-is",
    title: "What Grihox is — and is not",
    paras: [
      "Grihox is a platform. We give owners tools to manage their property, and we help people find homes, property, mistri, vehicles, engineers and builders.",
      "Grihox is not a broker, agent, property owner, contractor or transport company. We are not a party to any rent, sale, job, booking or construction deal made between users. We take no commission. Prices, payments, quality of work and the deal itself are between the people involved.",
    ],
  },
  {
    id: "accounts",
    title: "Your account",
    list: [
      "You must be 18 or older and give true information, including a phone number you use.",
      "Each kind of account has its own portal: owners, mistri, vehicle owners, engineers and customers. Use the right one for what you do.",
      "Keep your password private. You are responsible for what happens in your account.",
      "One free trial is allowed per person and phone number. Making extra accounts to get more trials is not allowed.",
    ],
  },
  {
    id: "posts",
    title: "Posts, profiles and content",
    list: [
      "Only post what is true and what you have the right to post — a property you own or manage, a job you really need, work you really did.",
      "Photos and text must not be misleading, copied from someone else, offensive or illegal.",
      "You keep ownership of what you post. You allow Grihox to show it on the platform, in search and in shared links so the service can work.",
      "Posts end after their set time and can be renewed. We may remove a post that breaks these terms.",
    ],
  },
  {
    id: "conduct",
    title: "Things you must not do",
    list: [
      "Post fake listings, fake jobs or fake profiles, or ask for money before a property or work is seen.",
      "Leave fake ratings or reports, or pressure someone to change a rating.",
      "Collect other users' phone numbers or data for spam or resale.",
      "Try to break, overload or get around Grihox's security, limits or plans.",
      "Use Grihox for anything illegal in Bangladesh.",
    ],
  },
  {
    id: "verification",
    title: "Verification, ratings and reports",
    list: [
      "A ✓ verified badge means we checked the documents a provider sent. It is not a guarantee of their work. Always check for yourself before paying.",
      "Only people who actually contacted a provider can rate them, once each.",
      "Anyone can report a post or profile. We review reports and may hide content or suspend accounts. Profiles that get several reports may be hidden until we review them.",
    ],
  },
  {
    id: "plans",
    title: "Plans and payments",
    list: [
      "Owners and providers can use Grihox free, with limits. Paid plans (Pro and Business) remove limits and add features. Current prices are on the Pricing page.",
      "New accounts get a free trial. Buying a plan during the trial adds the remaining trial days on top.",
      "Plans are paid in advance with bKash for 1, 3, 6 or 12 months. They do not renew automatically — you choose when to pay again.",
      "When a plan ends, your account moves to the free plan. Your data is kept; only the extra features and limits stop.",
      "We may change prices. A new price applies only to future payments, and we will tell you before it changes.",
      "Refunds are covered by our Refund Policy.",
    ],
  },
  {
    id: "suspension",
    title: "Suspending or closing accounts",
    paras: [
      "We may suspend or close an account that breaks these terms, harms other users, or is used for fraud. Where we can, we will tell you why.",
      "You may stop using Grihox at any time, and you can ask us to delete your account.",
    ],
  },
  {
    id: "liability",
    title: "Our responsibility",
    paras: [
      "We work hard to keep Grihox running and accurate, but it is provided as it is. We cannot promise it will always be available or free of errors.",
      "Grihox is not responsible for deals between users, the condition of a property, the quality of work, or loss caused by another user. As far as the law allows, our total responsibility to you is limited to the amount you paid us in the last 12 months.",
    ],
  },
  {
    id: "law",
    title: "Law and disputes",
    paras: ["These terms are governed by the laws of Bangladesh. If there is a problem, please contact us first — most issues can be solved quickly. Any dispute that cannot be solved will be handled by the courts of Bangladesh."],
  },
  {
    id: "changes",
    title: "Changes to these terms",
    paras: ["We may update these terms. When we make an important change, we will tell you in the app or by email before it takes effect. Using Grihox after that means you accept the new terms."],
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      pageKey="terms"
      title="Terms & Conditions"
      intro="The rules for using Grihox, written in plain words."
      sections={SECTIONS}
      related={[
        { label: "Privacy Policy", href: "/privacy" },
        { label: "Refund Policy", href: "/refund" },
      ]}
    />
  );
}
