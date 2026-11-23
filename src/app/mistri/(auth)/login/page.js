"use client";

import ProviderLogin from "@/components/provider/ProviderLogin";
import { MISTRI_PORTAL } from "@/lib/portals/mistriPortal";

const MistriLoginPage = () => <ProviderLogin portal={MISTRI_PORTAL} title="মিস্ত্রি login" subtitle="আপনার প্রোফাইল দেখুন ও বদলান" />;

export default MistriLoginPage;
