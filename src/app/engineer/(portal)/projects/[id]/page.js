import { redirect } from "next/navigation";

// আগের ঠিকানা — বদলানো এখন Portfolio পাতার drawer এ
export default async function EditProjectRedirect({ params }) {
  const { id } = await params;
  redirect(`/engineer/projects?edit=${encodeURIComponent(id)}`);
}
