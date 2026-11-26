import { requireUser } from "@/lib/auth";
import AccountView from "@/components/AccountView";

export const dynamic = "force-dynamic";

export default async function WaliAkun() {
  const u = await requireUser("WALI");
  return <AccountView name={u.name} role="Wali Asrama" info={[["ID pengguna", u.loginId, true], ["Peran", "Wali Asrama"]]} />;
}
