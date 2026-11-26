import { requireUser } from "@/lib/auth";
import AccountView from "@/components/AccountView";

export const dynamic = "force-dynamic";

export default async function SatpamAkun() {
  const u = await requireUser("SATPAM");
  return <AccountView name={u.name} role="Satpam" info={[["ID pengguna", u.loginId, true], ["Peran", "Satpam"]]} />;
}
