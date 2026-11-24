"use client";

import ProviderShell from "@/components/provider/ProviderShell";
import { ENGINEER_PORTAL } from "@/lib/portals/engineerPortal";

// ইঞ্জিনিয়ার ও নির্মাণের portal — সাধারণ সেবাদাতার shell, নিজের menu আর API দিয়ে
const EngineerShell = ({ children }) => <ProviderShell portal={ENGINEER_PORTAL}>{children}</ProviderShell>;

export default EngineerShell;
