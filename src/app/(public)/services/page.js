import { permanentRedirect } from "next/navigation";
import { mistriQuery } from "@/lib/publicMistri";

// পুরনো ঠিকানা — আগে share করা link নতুন মিস্ত্রি খোঁজার পাতায়
export default async function OldServicesPage({ searchParams }) {
  const query = mistriQuery(await searchParams);
  permanentRedirect(query ? `/find-mistri?${query}` : "/find-mistri");
}
