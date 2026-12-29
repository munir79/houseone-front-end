"use client";

import { use } from "react";
import RequestDetail from "@/components/vehicle/RequestDetail";

// একটা অনুরোধের পাতা — ফোনে তালিকা থেকে চাপলে, আর নোটিশের link থেকে
const VehicleRequestPage = ({ params }) => {
  const { code } = use(params);
  return <RequestDetail code={code} />;
};

export default VehicleRequestPage;
