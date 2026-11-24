"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import EmailCodeLogin from "@/components/booking/EmailCodeLogin";
import Card from "@/components/ui/Card";

// গ্রাহকের login — ইমেইলে কোড; password লাগে না
const BookingLoginPage = () => {
  const router = useRouter();
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-10 md:py-16">
      <Card className="flex flex-col gap-4">
        <div>
          <h1 className="text-xl font-bold">আমার বুকিং দেখুন</h1>
          <p className="mt-1 text-sm text-muted">যে ইমেইল দিয়ে অনুরোধ দিয়েছিলেন, সেটা দিন — কোড পাঠাব।</p>
        </div>
        <EmailCodeLogin submitLabel="Login" onDone={() => router.replace("/booking")} />
      </Card>
      <p className="text-center text-sm text-muted">
        এখনো অনুরোধ দেননি?{" "}
        <Link href="/booking/new" className="font-semibold text-primary hover:underline">
          শিফটিং বুক করুন
        </Link>
      </p>
    </div>
  );
};

export default BookingLoginPage;
