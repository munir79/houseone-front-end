import { permanentRedirect } from "next/navigation";

// পুরনো ঠিকানা — মিস্ত্রির পাতা এখন /find-mistri এ
export default async function OldMistriPage({ params }) {
  const { slug } = await params;
  permanentRedirect(`/find-mistri/${encodeURIComponent(slug)}`);
}
