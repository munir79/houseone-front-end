"use client";

import { useEffect } from "react";
import { recordProjectView } from "@/lib/publicEngineer";

// প্রকল্পের public পাতা খুললে — দিনে একবার গোনা (কিছু দেখায় না)
const ProjectViewTracker = ({ code, project }) => {
  useEffect(() => {
    recordProjectView(code, project);
  }, [code, project]);
  return null;
};

export default ProjectViewTracker;
