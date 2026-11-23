import MistriShell from "@/components/mistri/MistriShell";

export const metadata = { title: "Grihox মিস্ত্রি", robots: { index: false } };

export default function MistriPortalLayout({ children }) {
  return <MistriShell>{children}</MistriShell>;
}
