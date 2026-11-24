import BookingShell from "@/components/booking/BookingShell";

export const metadata = { title: "শিফটিং বুকিং · Grihox", robots: { index: false } };

export default function BookingLayout({ children }) {
  return <BookingShell>{children}</BookingShell>;
}
