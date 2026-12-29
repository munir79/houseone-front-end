"use client";

import ProviderLogin from "@/components/provider/ProviderLogin";
import { ENGINEER_PORTAL } from "@/lib/portals/engineerPortal";

const EngineerLoginPage = () => <ProviderLogin portal={ENGINEER_PORTAL} title="Log in to Grihox Construction" subtitle="Manage your leads, projects and profile" />;

export default EngineerLoginPage;
