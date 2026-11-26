import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fmt, remaining, waLink } from "@/lib/format";
import Icon from "@/components/Icon";
import Avatar from "@/components/Avatar";
import Badge from "@/components/Badge";
import Countdown from "@/components/Countdown";

export const dynamic = "force-dynamic";

export default async function KeluarPage() {
  const wali = await requireUser("WALI");
  const permits = await db.permit.findMany({
    where: { tenantId: wali.tenantId, status: { in: ["OUT", "APPROVED"] } },
    include: { student: { include: { roster: true } } },
    orderBy: { expectedReturn: "asc" },
  });
  const out = permits.filter((p) => p.status === "OUT");
  const waiting = permits.filter((p) => p.status === "APPROVED");
  const lateCount = out.filter((p) => remaining(p.expectedReturn)?.late).length;

  return (
    <div className="stack">
      <h1>Siswa sedang keluar</h1>
      <div className={"banner " + (lateCount ? "red" : "green")}>
        <Icon name={lateCount ? "alert" : "check"} size={20} />
        <strong>{lateCount ? `${lateCount} siswa melewati batas kembali` : "Tidak ada siswa yang terlambat"}</strong>
        <small>{out.length} siswa sedang di luar asrama</small>
      </div>

      <section className="card table-card">
        <div className="tbl">
          <div className="tr th"><span>Siswa</span><span>Tujuan</span><span>Keluar</span><span>Batas kembali</span><span>Sisa waktu</span><span>Aksi</span></div>
          {out.length === 0 && <p className="muted pad">Semua siswa ada di asrama.</p>}
          {out.map((p) => {
            const r = remaining(p.expectedReturn);
            const msg = `Assalamu'alaikum Bapak/Ibu, ananda ${p.student.name} belum kembali ke asrama sampai batas waktu yang ditentukan. Mohon informasinya.`;
            return (
              <div className={"tr" + (r?.late ? " late" : "")} key={p.id}>
                <span className="who-row"><Avatar name={p.student.name} size={34} /><span><strong>{p.student.name}</strong><small>{p.student.roster?.kelas}</small></span></span>
                <span>{p.destination}</span>
                <span>{fmt(p.outAt)}</span>
                <span>{fmt(p.expectedReturn)}</span>
                <span>{p.expectedReturn ? <Countdown target={p.expectedReturn.toISOString()} variant="chip" /> : <Badge status="OUT" />}</span>
                <span className="actions">
                  {p.student.roster && <a className="btn sm wa" href={waLink(p.student.roster.parentPhone, msg)} target="_blank" rel="noopener noreferrer"><Icon name="chat" size={15} /> Ortu</a>}
                  <Link href={`/wali/izin/${p.id}`} className="btn sm ghost-d">Detail</Link>
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="card">
        <h2>Disetujui, belum keluar gerbang</h2>
        {waiting.length === 0 && <p className="muted">Tidak ada.</p>}
        <div className="stagger">
          {waiting.map((p) => (
            <Link href={`/wali/izin/${p.id}`} className="row" key={p.id}>
              <div><strong>{p.student.name}</strong><small>{p.student.roster?.kelas} · harus kembali {fmt(p.expectedReturn)}</small></div>
              <Badge status="APPROVED" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
