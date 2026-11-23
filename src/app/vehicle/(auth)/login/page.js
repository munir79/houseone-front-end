"use client";

import ProviderLogin from "@/components/provider/ProviderLogin";
import { VEHICLE_PORTAL } from "@/lib/portals/vehiclePortal";

const VehicleLoginPage = () => <ProviderLogin portal={VEHICLE_PORTAL} title="গাড়িওয়ালা login" subtitle="আপনার প্রোফাইল আর গাড়ির তালিকা দেখুন ও বদলান" />;

export default VehicleLoginPage;
