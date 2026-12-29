import { BadgeDollarSign, Gift, Languages, PhoneCall, ShieldCheck } from "lucide-react";

const ITEMS = [
  { icon: Gift, title: "Free to start", text: "Search free · owners get 80 days free" },
  { icon: BadgeDollarSign, title: "No commission", text: "You keep every taka you earn" },
  { icon: PhoneCall, title: "Direct call & WhatsApp", text: "Talk straight to the owner or provider" },
  { icon: ShieldCheck, title: "Pay with bKash", text: "Safe payment on bKash's own page" },
  { icon: Languages, title: "Bangla & English", text: "Use Grihox in your language" },
];

// বড় পর্দাতেও এক copy পর্দার চেয়ে চওড়া — ঘোরার সময় ফাঁক দেখা যায় না
const LOOP = [...ITEMS, ...ITEMS];

const Card = ({ icon: Icon, title, text }) => (
  <li className="flex w-80 shrink-0 items-center gap-3 rounded-2xl border border-border bg-canvas px-4 py-3.5 shadow-card sm:w-96">
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
      <Icon className="h-5 w-5" aria-hidden="true" />
    </span>
    <span className="min-w-0">
      <span className="block text-base font-bold text-foreground">{title}</span>
      <span className="block truncate text-sm text-muted">{text}</span>
    </span>
  </li>
);

// hero র নিচে, সাদা পট্টি (hero থেকে আলাদা) — ডান থেকে বাঁয়ে একটানা চলে; mouse রাখলে থামে; "কম animation" এ স্থির
const TrustMarquee = () => (
  <section data-home-trust aria-label="Why people use Grihox" className="group relative overflow-hidden border-b border-border bg-surface py-6">
    {/* দুই পাশে ধীরে মিলিয়ে যায় */}
    <div className="[mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
      <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none">
        <ul className="flex shrink-0 gap-4 pr-4">
          {LOOP.map((item, index) => (
            <Card key={`${item.title}-${index}`} {...item} />
          ))}
        </ul>
        {/* দ্বিতীয় copy — ঘুরে আসার সময় ফাঁক না থাকে; পড়ার যন্ত্রে একবারই */}
        <ul className="flex shrink-0 gap-4 pr-4" aria-hidden="true">
          {LOOP.map((item, index) => (
            <Card key={`${item.title}-${index}`} {...item} />
          ))}
        </ul>
      </div>
    </div>
  </section>
);

export default TrustMarquee;
