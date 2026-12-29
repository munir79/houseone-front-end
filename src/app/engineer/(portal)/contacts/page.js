import { redirect } from "next/navigation";

// আগের ঠিকানা — এখন Clients (গ্রাহকের খাতা, নিচে নম্বর দেখার হিসাব)
export default function EngineerContactsRedirect() {
  redirect("/engineer/clients");
}
