"use client";

import { useState } from "react";
import { toast } from "sonner";
import ProjectCard from "@/components/engineer/ProjectCard";
import Button from "@/components/ui/Button";
import { fetchEngineerProjects } from "@/lib/publicEngineer";

// প্রোফাইলের প্রথম ১২টার পরের প্রকল্প — চাপলে পরের ১২টা আসে
const MoreProjects = ({ provider, pages }) => {
  const [loaded, setLoaded] = useState([]);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  const loadMore = async () => {
    setIsLoading(true);
    try {
      const next = await fetchEngineerProjects(provider.code, page + 1);
      setLoaded((prev) => [...prev, ...next.projects.filter(({ code }) => !prev.some((one) => one.code === code))]);
      setPage(next.page);
    } catch {
      toast.error("আরও প্রকল্প আনা যায়নি — আবার চেষ্টা করুন");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {loaded.map((project) => (
        <ProjectCard key={project.code} provider={provider} project={project} />
      ))}
      {page < pages && (
        <div className="flex justify-center sm:col-span-2 lg:col-span-3">
          <Button variant="outline" onClick={loadMore} isLoading={isLoading} data-more-projects>
            আরও প্রকল্প দেখুন
          </Button>
        </div>
      )}
    </>
  );
};

export default MoreProjects;
