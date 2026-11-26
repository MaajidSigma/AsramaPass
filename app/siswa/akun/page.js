import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { maskPhone } from "@/lib/format";
import AccountView from "@/components/AccountView";

export const dynamic = "force-dynamic";

export default async function SiswaAkun() {
  const user = await requireUser("SISWA");
  const r = user.rosterId ? await db.roster.findUnique({ where: { id: user.rosterId } }) : null;
  return (
    <AccountView name={user.name} role="Siswa" info={[
      ["NIS", user.loginId, true], ["Kelas", r?.kelas ?? "-", true], ["Kamar", r?.kamar ?? "-", true],
      ["WA orang tua", r ? maskPhone(r.parentPhone) : "-", true],
    ]} />
  );
}
