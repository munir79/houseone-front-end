"use client";

import ProviderShell from "@/components/provider/ProviderShell";
import { MISTRI_PORTAL } from "@/lib/portals/mistriPortal";

// মিস্ত্রির portal — সাধারণ সেবাদাতার shell, মিস্ত্রির menu আর API দিয়ে
const MistriShell = ({ children }) => <ProviderShell portal={MISTRI_PORTAL}>{children}</ProviderShell>;

export default MistriShell;
