import { redirect } from "next/navigation";

// আগের ঠিকানা — template এখন Settings এর tab এ
export default function EngineerTemplatesRedirect() {
  redirect("/engineer/settings?tab=templates");
}
