"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

const FLOWS = [
  {
    key: "looking",
    label: "I'm looking",
    steps: [
      { title: "Search your area", text: "Pick To-Let, Buy & Sell, a mistri, a vehicle or a builder, then type your area." },
      { title: "Compare and check", text: "See photos, prices, ratings and verified badges. Save or compare a few." },
      { title: "Call or WhatsApp directly", text: "Tap to see the number and talk to the owner or provider. No middleman, no commission." },
    ],
  },
  {
    key: "owner",
    label: "I own property",
    steps: [
      { title: "Add your house or market", text: "Enter floors, flats or shops. Grihox builds the list for you." },
      { title: "Add tenants and rent", text: "Type it in, or send a form link for the tenant to fill." },
      { title: "Bill, collect and grow", text: "Make all bills in one tap, send receipts on WhatsApp, post To-Let or sell." },
    ],
  },
  {
    key: "provider",
    label: "I offer a service",
    steps: [
      { title: "Make your free profile", text: "Mistri, pickup and truck owners, engineers and builders — add your work and area." },
      { title: "Get requests near you", text: "People nearby post what they need. You answer the ones you can do." },
      { title: "Win work, earn ratings", text: "Customers call you directly. Good ratings and verification put you higher." },
    ],
  },
];

// তিন রকম মানুষের জন্য তিন ধাপ — tab বদলালে ধাপ বদলায়
const HowItWorks = () => {
  const [flow, setFlow] = useState(FLOWS[0]);
  return (
    <div className="flex flex-col gap-6">
      <div role="tablist" aria-label="Who are you?" className="mx-auto flex w-full max-w-xl gap-1 rounded-xl border border-border bg-surface p-1 shadow-card">
        {FLOWS.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={item.key === flow.key}
            data-how-tab={item.key}
            onClick={() => setFlow(item)}
            className={cn("min-h-11 flex-1 rounded-lg px-2 text-sm font-semibold transition-colors", item.key === flow.key ? "bg-primary text-primary-foreground" : "text-muted hover:bg-primary-soft hover:text-foreground")}
          >
            {item.label}
          </button>
        ))}
      </div>
      <ol data-how-steps={flow.key} className="grid gap-4 md:grid-cols-3">
        {flow.steps.map((step, index) => (
          <li key={step.title} className="relative flex flex-col gap-2 rounded-2xl border border-border bg-surface p-5 shadow-card">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-base font-bold text-primary-foreground">{index + 1}</span>
            <h3 className="text-base font-bold">{step.title}</h3>
            <p className="text-sm text-muted">{step.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
};

export default HowItWorks;
