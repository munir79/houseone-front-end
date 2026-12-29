"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import LeadDetail from "@/components/engineer/LeadDetail";

// একটা lead এর পুরো পাতা — নোটিশ আর ইমেইলের link এখানে আসে; ফোনে তালিকা থেকেও
const EngineerPostPage = ({ params }) => {
  const { code } = use(params);
  return (
    <div className="flex flex-col gap-4">
      <Link href="/engineer/posts" className="flex w-fit items-center gap-1 text-sm font-semibold text-primary hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        New Leads
      </Link>
      <LeadDetail code={code} />
    </div>
  );
};

export default EngineerPostPage;
