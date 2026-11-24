"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Wrench } from "lucide-react";
import Card from "@/components/ui/Card";
import { fetchWorkTypes } from "@/lib/publicMistri";

// নতুন বাসায় যা প্রায় সবারই লাগে — নাম ইংরেজিতে মিলিয়ে কাজের ধরন
const NEEDED = ["AC", "Electrician", "Plumber", "Dish line", "Carpenter"];

// বুকিং পাকা — নতুন বাসার কাছের মিস্ত্রি এক চাপে (বাসা বদল + মিস্ত্রি)
const MistriSuggest = ({ to }) => {
  const [types, setTypes] = useState([]);

  useEffect(() => {
    fetchWorkTypes()
      .then((all) => setTypes(NEEDED.map((key) => all.find(({ nameEn }) => nameEn === key)).filter(Boolean)))
      .catch(() => setTypes([]));
  }, []);

  const [lng, lat] = to.location.coordinates;
  const base = { lat: String(lat), lng: String(lng), place: to.areaName };
  const linkFor = (work) => `/find-mistri?${new URLSearchParams(work ? { ...base, work } : base)}`;

  return (
    <Card data-mistri-suggest className="flex flex-col gap-3">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
          <Wrench className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-bold">নতুন বাসায় মিস্ত্রি লাগবে?</h2>
          <p className="text-sm text-muted">AC খোলা-লাগানো, ফ্যান-লাইট, পানির লাইন — {to.areaName}-এর কাছের মিস্ত্রি, সরাসরি ফোন।</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {types.map(({ _id, name }) => (
          <Link key={_id} href={linkFor(_id)} className="inline-flex min-h-10 items-center rounded-full border border-border px-3.5 text-sm font-semibold hover:border-primary hover:bg-primary-soft">
            {name}
          </Link>
        ))}
        <Link href={linkFor("")} data-mistri-suggest-all className="inline-flex min-h-10 items-center rounded-full bg-primary px-3.5 text-sm font-semibold text-primary-foreground">
          সব মিস্ত্রি দেখুন →
        </Link>
      </div>
    </Card>
  );
};

export default MistriSuggest;
