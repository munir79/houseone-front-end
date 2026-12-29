"use client";

import { use } from "react";
import MistriJobDetail from "@/components/job/MistriJobDetail";

// একটা কাজের পাতা — ফোনে তালিকা থেকে চাপলে, আর নোটিশের link থেকে
const MistriJobPage = ({ params }) => {
  const { code } = use(params);
  return <MistriJobDetail code={code} />;
};

export default MistriJobPage;
