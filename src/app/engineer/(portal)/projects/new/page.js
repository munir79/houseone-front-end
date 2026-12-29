import { redirect } from "next/navigation";

// আগের ঠিকানা — নতুন প্রকল্প এখন Portfolio পাতার drawer এ
export default function NewProjectRedirect() {
  redirect("/engineer/projects?add=1");
}
