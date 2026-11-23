"use client";

import ProviderJoin from "@/components/provider/ProviderJoin";
import { VEHICLE_PORTAL } from "@/lib/portals/vehiclePortal";

const VehicleJoinPage = () => <ProviderJoin portal={VEHICLE_PORTAL} title="গাড়িওয়ালা হিসেবে যোগ দিন" subtitle="ভ্যান, পিকআপ, ট্রাক — একক মালিক বা কোম্পানি। কাছের গ্রাহক আপনাকে খুঁজে ফোন করবেন। কোনো কমিশন নেই।" />;

export default VehicleJoinPage;
