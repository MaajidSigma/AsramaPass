import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fmt } from "@/lib/format";
import Avatar from "@/components/Avatar";
import Badge from "@/components/Badge";
import Icon from "@/components/Icon";

export const dynamic = "force-dynamic";

export default async function WaliRiwayat() {
  const wali = await requireUser("WALI");
  const list = await db.permit.findMany({
    where: { tenantId: wali.tenantId, status: { in: ["REJECTED", "RETURNED"] } },
    include: { student: { include: { roster: true } } },
    orderBy: { decidedAt: "desc" },
    take: 50,
  });
  return (
    <div className="stack">
      <div className="between"><h1>Riwayat izin</h1><a href="/api/export" className="btn primary sm"><Icon name="download" size={16} /> Unduh laporan CSV</a></div>
      <section className="card table-card">
        <div className="tbl">
          <div className="tr th five"><span>Siswa</span><span>Jenis</span><span>Diputuskan</span><span>Kembali</span><span>Status</span></div>
          {list.length === 0 && <p className="muted pad">Belum ada riwayat.</p>}
          {list.map((p) => (
            <Link href={`/wali/izin/${p.id}`} className="tr five" key={p.id}>
              <span className="who-row"><Avatar name={p.student.name} size={34} /><span><strong>{p.student.name}</strong><small>{p.student.roster?.kelas}</small></span></span>
              <span>{p.type} · {p.category}</span>
              <span>{fmt(p.decidedAt)}</span>
              <span>{p.returnedAt ? fmt(p.returnedAt) : "-"}</span>
              <span><Badge status={p.status} /></span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
