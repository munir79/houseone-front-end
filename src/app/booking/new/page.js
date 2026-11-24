import BookingForm from "@/components/booking/BookingForm";

// শিফটিং বুক করুন — একবার লিখুন, কাছের গাড়িওয়ালারা দাম দেবেন
export default function NewBookingPage() {
  return (
    <>
      <div>
        <p className="text-sm font-semibold text-primary">দাম নিন · কোনো কমিশন নেই</p>
        <h1 className="mt-1 text-2xl font-bold">শিফটিং বুক করুন</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted">একবার লিখুন — কাছের গাড়িওয়ালারা দাম পাঠাবেন। রেটিং আর দাম দেখে একজনকে বাছুন, তারপর সরাসরি কথা বলুন।</p>
      </div>
      <BookingForm />
    </>
  );
}
