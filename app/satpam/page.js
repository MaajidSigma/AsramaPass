import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { markOutAction, markInAction, reportLateAction } from "@/app/actions";
import { fmt, fmtTime, remaining } from "@/lib/format";
import Icon from "@/components/Icon";
import Avatar from "@/components/Avatar";
import Badge from "@/components/Badge";
import Toast from "@/components/Toast";
import CountUp from "@/components/CountUp";
import Countdown from "@/components/Countdown";

export const dynamic = "force-dynamic";

const LOG = {
  OUT: ["Keluar", "OUT"],
  IN: ["Kembali", "RETURNED"],
  DENIED: ["Ditahan", "PENDING"],
  VIOLATION: ["Pelanggaran", "REJECTED"],
};

export default async function SatpamHome({ searchParams }) {
  const guard = await requireUser("SATPAM");
  const tid = guard.tenantId;
  const [permits, logs] = await Promise.all([
    db.permit.findMany({ where: { tenantId: tid, status: { in: ["APPROVED", "OUT"] } }, include: { student: { include: { roster: true } } }, orderBy: { expectedReturn: "asc" } }),
    db.gateLog.findMany({ where: { tenantId: tid }, include: { student: { include: { roster: true } } }, orderBy: { createdAt: "desc" }, take: 8 }),
  ]);
  const approved = permits.filter((p) => p.status === "APPROVED");
  const out = permits.filter((p) => p.status === "OUT");
  const late = out.filter((p) => remaining(p.expectedReturn)?.late);

  return (
    <div className="stack">
      <Toast message={searchParams?.ok} />
      <div className="grid cols-2 wide-left">
        <section className="scan-card">
          <span className="deco d1" />
          <span className="scan-ico"><Icon name="qr" size={34} /></span>
          <div>
            <h1>Pindai QR tiket siswa</h1>
            <p>Arahkan kamera ke QR di HP atau cetakan siswa. Status izin dicek langsung ke wali asrama.</p>
          </div>
          <div className="actions">
            <Link href="/satpam/scan" className="btn green lg"><Icon name="camera" /> Buka kamera &amp; pindai</Link>
            <Link href="/satpam/cek" className="btn ghost-l">Cari NIS manual</Link>
          </div>
        </section>
        <div className="stack-s stagger">
          <div className="stat"><span className="stat-ico blue"><Icon name="shield" size={20} /></span><div><strong><CountUp value={permits.length} /></strong><small>Izin aktif hari ini</small></div></div>
          <div className="stat"><span className="stat-ico amber"><Icon name="door" size={20} /></span><div><strong><CountUp value={out.length} /></strong><small>Sedang di luar</small></div></div>
          <div className="stat"><span className="stat-ico red"><Icon name="alert" size={20} /></span><div><strong><CountUp value={late.length} /></strong><small>Terlambat kembali</small></div></div>
        </div>
      </div>

      <section className="card">
        <h2>Menunggu di gerbang</h2>
        {permits.length === 0 && <p className="muted">Belum ada izin aktif.</p>}
        <div className="stagger">
          {approved.map((p) => (
            <div className="row" key={p.id}>
              <div className="who-row"><Avatar name={p.student.name} /><div><strong>{p.student.name}</strong><small>{p.student.roster?.kelas} · harus kembali {fmt(p.expectedReturn)}</small></div></div>
              <form action={markOutAction}><input type="hidden" name="permitId" value={p.id} /><button className="btn sm primary">Catat keluar</button></form>
            </div>
          ))}
          {out.map((p) => {
            const r = remaining(p.expectedReturn);
            return (
              <div className={"row" + (r?.late ? " late" : "")} key={p.id}>
                <div className="who-row"><Avatar name={p.student.name} /><div><strong>{p.student.name}</strong><small>{p.student.roster?.kelas} · batas {fmt(p.expectedReturn)} · {r?.text}</small></div></div>
                <div className="actions">
                  {p.expectedReturn ? <Countdown target={p.expectedReturn.toISOString()} variant="chip" /> : <Badge status="OUT" />}
                  {r?.late && <form action={reportLateAction}><input type="hidden" name="permitId" value={p.id} /><button className="btn sm amber">Lapor wali</button></form>}
                  <form action={markInAction}><input type="hidden" name="permitId" value={p.id} /><button className="btn sm green">Catat kembali</button></form>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="card">
        <h2>Aktivitas terbaru</h2>
        {logs.length === 0 && <p className="muted">Belum ada aktivitas gerbang.</p>}
        <div className="stagger">
          {logs.map((l) => (
            <div className="row" key={l.id}>
              <div className="who-row"><Avatar name={l.student?.name || "?"} size={34} /><div><strong>{l.student?.name ?? "-"}</strong><small>{l.student?.roster?.kelas} {l.note ? `· ${l.note}` : ""}</small></div></div>
              <div className="actions"><Badge status={LOG[l.type][1]} label={LOG[l.type][0]} /><time className="muted small">{fmtTime(l.createdAt)}</time></div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
