"use client";

import ProviderShell from "@/components/provider/ProviderShell";
import { VEHICLE_PORTAL } from "@/lib/portals/vehiclePortal";

// গাড়িওয়ালার portal — সাধারণ সেবাদাতার shell, গাড়িওয়ালার menu আর API দিয়ে
const VehicleShell = ({ children }) => <ProviderShell portal={VEHICLE_PORTAL}>{children}</ProviderShell>;

export default VehicleShell;
