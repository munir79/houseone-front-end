import BookingGate from "@/components/booking/BookingGate";

export const metadata = { title: "শিফটিং বুকিং · Grihox", description: "একবার লিখুন — কাছের গাড়িওয়ালারা দাম পাঠাবেন। কোনো কমিশন নেই।" };

export default function PublicBookingLayout({ children }) {
  return <BookingGate>{children}</BookingGate>;
}
