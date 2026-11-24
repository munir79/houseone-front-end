"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ProjectForm from "@/components/engineer/ProjectForm";
import Skeleton from "@/components/ui/Skeleton";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { useGetMyProjectQuery } from "@/redux/features/engineer/engineerApi";

// প্রকল্প বদলানো
const EditProjectPage = ({ params }) => {
  const { id } = use(params);
  const { data, isLoading, error } = useGetMyProjectQuery(id);
  const project = data?.data;

  return (
    <>
      <Link href="/engineer/projects" className="flex w-fit items-center gap-1 text-sm font-semibold text-primary hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        প্রকল্প
      </Link>
      <h1 className="text-2xl font-bold">প্রকল্প বদলান</h1>
      {isLoading ? <Skeleton className="h-64 w-full" /> : error || !project ? <p className="text-sm text-danger">{getErrorMessage(error, "প্রকল্প পাওয়া যায়নি।")}</p> : <ProjectForm key={project.updatedAt} project={project} />}
    </>
  );
};

export default EditProjectPage;
