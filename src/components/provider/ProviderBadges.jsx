"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { isNavActive } from "@/lib/navigation";
import { useSocketEvent } from "@/socket/useSocketEvent";

// menu এর লাল সংখ্যা চালু রাখা — নতুন নোটিশ এলে, পাতা বদলালে নতুন করে আনা;
// "আমার সাড়া" বা "বুকিং" পাতা খুললে সেটা দেখা হয়েছে জানানো (তখন সংখ্যা ০)
const ProviderBadges = ({ portal, refetch }) => {
  const pathname = usePathname();
  const [markSeen] = portal.useMarkSeen();
  const isFirst = useRef(true);

  // প্রথমবার নিজেই আনে — আগে আনা শুরু না হলে নতুন করে আনা যায় না, তাই প্রথম পাতায় বাদ
  const refresh = () => {
    try {
      refetch();
    } catch {
      // এখনো প্রথমবার আনা চলছে
    }
  };

  useEffect(() => {
    const section = portal.nav.find((item) => item.seenKey && isNavActive(pathname, item));
    if (section) markSeen(section.seenKey);
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, portal.nav, markSeen]);

  useSocketEvent("notification", refresh);
  return null;
};

export default ProviderBadges;
