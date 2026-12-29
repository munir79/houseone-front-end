"use client";

import { BadgeCheck, FileText, FolderKanban, Gift, Inbox } from "lucide-react";
import ProviderJoin from "@/components/provider/ProviderJoin";
import { ENGINEER_PORTAL } from "@/lib/portals/engineerPortal";

// কেন যোগ দেবেন — পাশে (ফোনে ফর্মের উপরে)
const PERKS = [
  { icon: Inbox, text: "Get client leads in your districts — instantly" },
  { icon: FolderKanban, text: "Show finished projects with photos and verified client feedback" },
  { icon: FileText, text: "Your own public page, company brochure and QR code" },
  { icon: BadgeCheck, text: "Get verified and rank higher in search" },
  { icon: Gift, text: "Free during the launch" },
];

const EngineerJoinPage = () => <ProviderJoin portal={ENGINEER_PORTAL} title="Join Grihox Construction" subtitle="For developers, contractors, architects, engineers and interior firms — individual or company." perks={PERKS} />;

export default EngineerJoinPage;
