import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Building2, Check, HardHat, Landmark, Store, Truck, Wrench } from "lucide-react";
import { Stagger, StaggerItem } from "@/components/home/Motion";
import LinkButton from "@/components/ui/LinkButton";

// ছবি — public/images/home এ একই নামে নতুন ছবি রাখলেই বদলায়
const GROUPS = [
  {
    key: "house",
    icon: Building2,
    label: "House owners",
    title: "Your rent, under control",
    image: "/images/home/why-house.jpg",
    points: ["Every flat, tenant and rent in one place", "All bills in one tap, receipts on WhatsApp", "Free To-Let and Buy & Sell posts"],
    cta: "Join as a house owner",
    href: "/register?as=owner",
    more: "/for/house-owners",
  },
  {
    key: "market",
    icon: Store,
    label: "Market owners",
    title: "Every shop, every taka, clear",
    image: "/images/home/why-market.jpg",
    points: ["Monthly rent and service charge per shop", "Salami and security deposit kept safe", "Yearly rent increase worked out for you"],
    cta: "Join as a market owner",
    href: "/register?as=owner",
    more: "/for/market-owners",
  },
  {
    key: "samity",
    icon: Landmark,
    label: "Shop owner samity",
    title: "A samity members can trust",
    image: "/images/home/why-samity.jpg",
    points: ["Member fees with receipts", "Fund and expenses open to all members", "Notices and committee in one place"],
    cta: "Start your samity",
    href: "/register?as=owner",
    more: "/for/samity",
  },
  {
    key: "mistri",
    icon: Wrench,
    label: "Mistri",
    title: "Get work from your own area",
    image: "/images/home/why-mistri.jpg",
    points: ["Nearby jobs come to your phone", "Customers call you directly", "No commission on your work"],
    cta: "Join as a mistri",
    href: "/mistri/join",
    more: "/for/mistri",
  },
  {
    key: "vehicle",
    icon: Truck,
    label: "Pickup & truck owners",
    title: "More trips, fair bids",
    image: "/images/home/why-vehicle.jpg",
    points: ["House shifting and goods requests near you", "Bid your own price, win the trip", "One vehicle or a whole fleet"],
    cta: "Join as a vehicle owner",
    href: "/vehicle/join",
    more: "/for/vehicle-owners",
  },
  {
    key: "engineer",
    icon: HardHat,
    label: "Engineers & builders",
    title: "Show your work, win projects",
    image: "/images/home/why-engineer.jpg",
    points: ["Project showcase with photos", "Verified reviews from real clients", "Leads from people ready to build"],
    cta: "Join as an engineer",
    href: "/engineer/join",
    more: "/for/engineers",
  },
];

// home — প্রতিটা দলের জন্য কেন Grihox: পুরো card জুড়ে ছবি, নিচে সুবিধা আর যোগ দেওয়ার button
// mouse রাখলে উঠে আসে, ছবি ধীরে বড় হয়, ধারে সবুজ আলো
const WhyJoin = () => (
  <Stagger data-home-why className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
    {GROUPS.map(({ key, icon: Icon, label, title, image, points, cta, href, more }, index) => (
      <StaggerItem key={key} data-why={key} className="group relative isolate flex min-h-[30rem] flex-col justify-between overflow-hidden rounded-3xl bg-sidebar p-5 shadow-2xl ring-1 ring-sidebar-foreground/10 transition duration-300 hover:-translate-y-1.5 hover:ring-sidebar-accent/60 hover:shadow-[0_24px_60px_-12px_rgb(94_233_160/0.35)] sm:p-6">
        <Image src={image} alt="" fill sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw" className="-z-20 object-cover transition-transform duration-700 group-hover:scale-110" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-sidebar via-sidebar/85 to-sidebar/20 transition-colors duration-300 group-hover:via-sidebar/80" />
        <div className="flex items-start justify-between gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-sidebar-foreground/20 bg-sidebar-foreground/10 py-1.5 pr-3.5 pl-1.5 text-xs font-semibold tracking-wide text-sidebar-foreground uppercase backdrop-blur-md">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent text-accent-foreground">
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
            {label}
          </span>
          <span aria-hidden="true" className="text-3xl font-bold text-sidebar-foreground/20 tabular-nums transition-colors group-hover:text-sidebar-accent/60">
            {String(index + 1).padStart(2, "0")}
          </span>
        </div>
        <div className="flex flex-col gap-4">
          <h3 className="text-2xl leading-tight font-bold text-sidebar-foreground">{title}</h3>
          <ul className="flex flex-col gap-2">
            {points.map((point) => (
              <li key={point} className="flex items-start gap-2.5 text-sm text-sidebar-foreground/85">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sidebar-accent/20 text-sidebar-accent">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                {point}
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-1 border-t border-sidebar-foreground/15 pt-4">
            <LinkButton href={href} variant="accent" fullWidth data-why-cta={key}>
              {cta}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </LinkButton>
            {more && (
              <Link href={more} data-why-more={key} className="inline-flex min-h-10 items-center justify-center gap-1 text-sm font-semibold text-sidebar-foreground/85 underline-offset-4 hover:text-sidebar-accent hover:underline">
                Learn more
              </Link>
            )}
          </div>
        </div>
      </StaggerItem>
    ))}
  </Stagger>
);

export default WhyJoin;
