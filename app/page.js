import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { HOME } from "@/lib/format";

export default async function Index() {
  const s = await getSession();
  redirect(s ? HOME[s.role] || "/login" : "/login");
}
