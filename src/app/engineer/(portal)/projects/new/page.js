"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ProjectForm from "@/components/engineer/ProjectForm";

// নতুন প্রকল্প — কাজের গল্প
const NewProjectPage = () => (
  <>
    <Link href="/engineer/projects" className="flex w-fit items-center gap-1 text-sm font-semibold text-primary hover:underline">
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      প্রকল্প
    </Link>
    <h1 className="text-2xl font-bold">নতুন প্রকল্প</h1>
    <ProjectForm />
  </>
);

export default NewProjectPage;
