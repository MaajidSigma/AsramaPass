import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { remaining, waLink } from "@/lib/format";
import StudentTable from "@/components/StudentTable";

export const dynamic = "force-dynamic";

export default async function DataSiswa() {
  const wali = await requireUser("WALI");
  const [roster, out] = await Promise.all([
    db.roster.findMany({ where: { tenantId: wali.tenantId }, include: { user: true }, orderBy: [{ kelas: "asc" }, { fullName: "asc" }] }),
    db.permit.findMany({ where: { tenantId: wali.tenantId, status: "OUT" } }),
  ]);
  const outBy = new Map(out.map((p) => [p.studentId, p]));
  const rows = roster.map((r) => {
    const p = r.user ? outBy.get(r.user.id) : null;
    const status = p ? (remaining(p.expectedReturn)?.late ? "LATE" : "OUT") : "DORM";
    return {
      nis: r.nis, name: r.fullName, kelas: r.kelas, kamar: r.kamar, userId: r.user?.id ?? null, status,
      wa: waLink(r.parentPhone, `Assalamu'alaikum Bapak/Ibu, saya wali asrama dari ananda ${r.fullName}.`),
    };
  });
  return (
    <div className="stack">
      <div><h1>Data siswa</h1><p className="muted">{rows.length} siswa terdaftar di data sekolah. Reset password untuk siswa yang lupa.</p></div>
      <StudentTable rows={rows} />
    </div>
  );
}
