import VehicleShell from "@/components/vehicle/VehicleShell";

export const metadata = { title: "Grihox গাড়িওয়ালা", robots: { index: false } };

export default function VehiclePortalLayout({ children }) {
  return <VehicleShell>{children}</VehicleShell>;
}
