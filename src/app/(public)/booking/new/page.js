import Image from "next/image";
import { BadgePercent, ClipboardEdit, Handshake, ListChecks } from "lucide-react";
import BookingForm from "@/components/booking/BookingForm";
import { VEHICLE_HERO_IMAGE } from "@/lib/vehicleOptions";
import { vehiclePublicApi } from "@/lib/publicVehicle";
import { toBanglaNumber } from "@/lib/toBanglaNumber";

const STEPS = [
  { icon: ClipboardEdit, label: "একবার লিখুন" },
  { icon: ListChecks, label: "কয়েকটা দাম আসবে" },
  { icon: Handshake, label: "একজনকে বাছুন" },
];

export const metadata = { title: "শিফটিং বুক করুন — দাম নিন · Grihox", alternates: { canonical: "/booking/new" } };

// শিফটিং বুক করুন — একবার লিখুন, কাছের গাড়িওয়ালারা দাম দেবেন; ফর্ম hero র উপরে উঠে বসে, ফোনেও প্রথম পর্দায় দেখা যায়
// ?to=গাড়িওয়ালার code — Free গাড়িওয়ালাকে "অনুরোধ পাঠান"; শুধু তিনি দেখেন, তাঁর গাড়ির ধরন থেকে
export default async function NewBookingPage({ searchParams }) {
  const params = await searchParams;
  const target = typeof params.to === "string" && /^[a-z0-9]{6}$/.test(params.to) ? await vehiclePublicApi.fetchOne(params.to).catch(() => null) : null;
  const direct = target ? { code: target.code, name: target.name, vehicleTypes: target.vehicleTypes ?? [] } : null;
  return (
    <>
      <section className="relative isolate overflow-hidden bg-sidebar">
        <Image src={VEHICLE_HERO_IMAGE} alt="" fill priority sizes="100vw" className="-z-20 object-cover object-[80%_center]" />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-sidebar/95 via-sidebar/80 to-sidebar/30" />
        <div className="mx-auto flex max-w-4xl flex-col gap-4 px-4 pt-8 pb-20 md:pt-12 md:pb-24">
          <div className="max-w-xl">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-sidebar-accent">
              <BadgePercent className="h-4 w-4" aria-hidden="true" />
              দাম নিন · কোনো কমিশন নেই
            </p>
            <h1 className="mt-2 text-3xl leading-tight font-bold tracking-tight text-sidebar-foreground sm:text-4xl">{direct ? `${direct.name} কে অনুরোধ পাঠান` : "শিফটিং বুক করুন"}</h1>
            <p className="mt-2 text-sm text-sidebar-foreground/90 sm:text-base">{direct ? "কী শিফট করবেন লিখুন — শুধু তিনি দেখবেন। দাম দিলে বাছতে পারবেন, তখন দুজনে নম্বর পাবেন। ৬ ঘণ্টায় দাম না এলে কাছের ৩ জন Pro দেখাব।" : "কাছের গাড়িওয়ালারা দাম পাঠাবেন। রেটিং আর দাম দেখে একজনকে বাছুন, তারপর সরাসরি কথা বলুন।"}</p>
          </div>
          <ol data-booking-steps className="flex flex-wrap gap-2">
            {STEPS.map(({ icon: Icon, label }, index) => (
              <li key={label} className="flex items-center gap-2 rounded-full border border-sidebar-foreground/20 bg-sidebar-foreground/10 py-1 pr-3 pl-1 text-sm font-medium text-sidebar-foreground backdrop-blur-md">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-sidebar-accent text-xs font-bold text-sidebar">{toBanglaNumber(index + 1)}</span>
                <Icon className="h-4 w-4 text-sidebar-accent" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <div className="relative mx-auto -mt-12 w-full max-w-4xl px-4 pb-10 md:-mt-14">
        <div className="rounded-3xl bg-background p-3 shadow-card md:p-5">
          <BookingForm direct={direct} />
        </div>
      </div>
    </>
  );
}
