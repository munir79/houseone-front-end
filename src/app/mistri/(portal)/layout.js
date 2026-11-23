import MistriShell from "@/components/mistri/MistriShell";

export const metadata = { title: "HouseOne মিস্ত্রি", robots: { index: false } };

export default function MistriPortalLayout({ children }) {
  return <MistriShell>{children}</MistriShell>;
}
