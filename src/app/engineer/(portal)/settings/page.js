"use client";

import { Suspense } from "react";
import TemplateManager from "@/components/engineer/TemplateManager";
import SettingsPage from "@/components/provider/pages/SettingsPage";

// ইঞ্জিনিয়ারের সেটিংস — Account · Notifications · Response templates
const TABS = [{ value: "templates", label: "Response templates", content: <TemplateManager /> }];

const EngineerSettingsPage = () => (
  <Suspense>
    <SettingsPage extraTabs={TABS} />
  </Suspense>
);

export default EngineerSettingsPage;
