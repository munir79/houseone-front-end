import HelpView from "@/components/help/HelpView";
import { HELP_TABS } from "@/lib/helpContent";

export const metadata = {
  title: "Help Center · Grihox",
  description: "Answers for house owners, market owners, engineers, vehicle owners and mistris — and WhatsApp help when you need it.",
  alternates: { canonical: "/help" },
};

// সাহায্যের পাতা — login ছাড়া সবার জন্য; ?for= দিয়ে নির্দিষ্ট portal এর tab
export default async function HelpPage({ searchParams }) {
  const params = await searchParams;
  const initialTab = HELP_TABS.some(({ key }) => key === params.for) ? params.for : "house";
  return <HelpView initialTab={initialTab} />;
}
