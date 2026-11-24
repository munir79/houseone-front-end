"use client";

import { useRouter } from "next/navigation";
import EmailCodeLogin from "@/components/booking/EmailCodeLogin";
import Card from "@/components/ui/Card";

// গ্রাহকের login — ইমেইলে কোড; password লাগে না
const BookingLoginPage = () => {
  const router = useRouter();
  return (
    <Card className="mx-auto flex w-full max-w-md flex-col gap-4">
      <div>
        <h1 className="text-xl font-bold">আমার বুকিং দেখুন</h1>
        <p className="mt-1 text-sm text-muted">যে ইমেইল দিয়ে অনুরোধ দিয়েছিলেন, সেটা দিন — কোড পাঠাব।</p>
      </div>
      <EmailCodeLogin submitLabel="Login" onDone={() => router.replace("/booking")} />
    </Card>
  );
};

export default BookingLoginPage;
