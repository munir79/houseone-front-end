"use client";

import ProviderLogin from "@/components/provider/ProviderLogin";
import { ENGINEER_PORTAL } from "@/lib/portals/engineerPortal";

const EngineerLoginPage = () => <ProviderLogin portal={ENGINEER_PORTAL} title="ইঞ্জিনিয়ার ও নির্মাণ login" subtitle="আপনার প্রোফাইল আর প্রকল্প দেখুন ও বদলান" />;

export default EngineerLoginPage;
