import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { dayKey, fmt, fmtLong, fmtTime, greeting, remaining, toLocalInput } from "@/lib/format";
import Icon from "@/components/Icon";
import Avatar from "@/components/Avatar";
import Badge from "@/components/Badge";
import { BarChart, Donut } from "@/components/Charts";
import DecisionModal from "@/components/DecisionModal";
import CountUp from "@/components/CountUp";
import Countdown from "@/components/Countdown";

export const dynamic = "force-dynamic";

export default async function WaliHome() {
  const wali = await requireUser("WALI");
  const tid = wali.tenantId;
  const since = new Date(Date.now() - 7 * 86400000);
  const [permits, totalStudents, recent, logs] = await Promise.all([
    db.permit.findMany({ where: { tenantId: tid, status: { in: ["PENDING", "APPROVED", "OUT"] } }, include: { student: { include: { roster: true } } }, orderBy: { createdAt: "asc" } }),
    db.roster.count({ where: { tenantId: tid } }),
    db.permit.findMany({ where: { tenantId: tid, createdAt: { gte: since } }, select: { createdAt: true } }),
    db.gateLog.findMany({ where: { tenantId: tid }, include: { student: true }, orderBy: { createdAt: "desc" }, take: 6 }),
  ]);
  const pending = permits.filter((p) => p.status === "PENDING");
  const out = permits.filter((p) => p.status === "OUT");
  const late = out.filter((p) => remaining(p.expectedReturn)?.late);

  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const key = dayKey(d);
    days.push({ key, label: new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", weekday: "short" }).format(d), value: recent.filter((p) => dayKey(p.createdAt) === key).length, today: i === 0 });
  }
  const inDorm = Math.max(0, totalStudents - out.length);

  const stats = [
    { n: pending.length, t: "Menunggu keputusan", ico: "clock", c: "amber" },
    { n: out.length, t: "Sedang di luar", ico: "door", c: "blue" },
    { n: late.length, t: "Terlambat kembali", ico: "alert", c: "red" },
    { n: totalStudents, t: "Total siswa", ico: "users", c: "green" },
  ];

  return (
    <div className="stack">
      <div>
        <h1>{greeting()}, {wali.name}</h1>
        <p className="muted">{fmtLong(new Date())}</p>
      </div>

      <div className="stats stagger">
        {stats.map((s) => (
          <div className="stat" key={s.t}>
            <span className={"stat-ico " + s.c}><Icon name={s.ico} size={20} /></span>
            <div><strong><CountUp value={s.n} /></strong><small>{s.t}</small></div>
          </div>
        ))}
      </div>

      <div className="grid cols-2 wide-left">
        <section className="card">
          <div className="between"><h2>Tren pengajuan</h2><small className="muted">7 hari terakhir</small></div>
          <BarChart data={days} />
        </section>
        <section className="card">
          <h2>Aktivitas kehadiran</h2>
          <Donut
            center={totalStudents} sub="siswa"
            segments={[
              { label: "Di asrama", value: inDorm, color: "#10B981" },
              { label: "Izin keluar", value: out.length - late.length, color: "#2563EB" },
              { label: "Terlambat", value: late.length, color: "#F43F5E" },
            ]}
          />
        </section>
      </div>

      <div className="grid cols-2 wide-left">
        <section className="card">
          <div className="between"><h2>Pengajuan terbaru</h2><Link href="/wali/pengajuan" className="link">Lihat semua</Link></div>
          {pending.length === 0 && <p className="muted">Tidak ada pengajuan yang menunggu.</p>}
          <div className="stagger">
            {pending.slice(0, 5).map((p) => (
              <div className="row" key={p.id}>
                <Link href={`/wali/izin/${p.id}`} className="who-row">
                  <Avatar name={p.student.name} />
                  <div><strong>{p.student.name}</strong><small>{p.student.roster?.kelas} · {p.type} · {p.category}</small></div>
                </Link>
                <div className="actions">
                  <DecisionModal permitId={p.id} mode="REJECT" studentName={p.student.name} label="Tolak" className="btn sm red-l" />
                  <DecisionModal permitId={p.id} mode="APPROVE" studentName={p.student.name} defaultReturn={toLocalInput(p.plannedReturn)} label="Setujui" className="btn sm green" />
                </div>
              </div>
            ))}
          </div>
        </section>
        <section className="card">
          <div className="between"><h2>Sedang di luar</h2><Link href="/wali/keluar" className="link">Papan pantau</Link></div>
          {out.length === 0 && <p className="muted">Semua siswa ada di asrama.</p>}
          <div className="stagger">
            {out.slice(0, 5).map((p) => {
              const r = remaining(p.expectedReturn);
              return (
                <Link href={`/wali/izin/${p.id}`} className={"row" + (r?.late ? " late" : "")} key={p.id}>
                  <div><strong>{p.student.name}</strong><small>Batas {fmt(p.expectedReturn)}</small></div>
                  {p.expectedReturn ? <Countdown target={p.expectedReturn.toISOString()} variant="chip" /> : <Badge status="OUT" />}
                </Link>
              );
            })}
          </div>
        </section>
      </div>

      <div className="grid cols-2 wide-left">
        <section className="card">
          <div className="between"><h2>Log gerbang terbaru</h2><small className="muted">Dicatat satpam</small></div>
          {logs.length === 0 && <p className="muted">Belum ada aktivitas gerbang.</p>}
          <ul className="feed stagger">
            {logs.map((l) => (
              <li key={l.id}>
                <span className={"fdot " + ({ OUT: "blue", IN: "green", DENIED: "amber", VIOLATION: "red" }[l.type])} />
                <div><strong>{l.student?.name ?? "-"}</strong><small>{{ OUT: "Keluar gerbang", IN: "Kembali ke asrama", DENIED: "Ditahan di gerbang", VIOLATION: "Dicatat sebagai pelanggaran" }[l.type]}{l.note && l.type === "IN" ? ` · ${l.note}` : ""}</small></div>
                <time>{fmtTime(l.createdAt)}</time>
              </li>
            ))}
          </ul>
        </section>
        <section className="card">
          <h2>Pintasan cepat</h2>
          <div className="shortcuts stagger">
            <Link href="/wali/pengajuan" className="short"><Icon name="file" size={20} /><span>Tinjau pengajuan</span></Link>
            <Link href="/wali/siswa" className="short"><Icon name="users" size={20} /><span>Data siswa</span></Link>
            <Link href="/wali/pengaturan" className="short"><Icon name="sliders" size={20} /><span>Pengaturan</span></Link>
            <a href="/api/export" className="short"><Icon name="download" size={20} /><span>Unduh laporan CSV</span></a>
          </div>
          <p className="muted small tip"><Icon name="zap" size={14} /> Tips: tekan <kbd>Ctrl</kbd> <kbd>K</kbd> untuk pindah halaman lebih cepat.</p>
        </section>
      </div>
    </div>
  );
}
