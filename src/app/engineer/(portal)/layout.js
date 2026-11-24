import EngineerShell from "@/components/engineer/EngineerShell";

export const metadata = { title: "Grihox ইঞ্জিনিয়ার ও নির্মাণ", robots: { index: false } };

export default function EngineerPortalLayout({ children }) {
  return <EngineerShell>{children}</EngineerShell>;
}
