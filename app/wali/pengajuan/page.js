import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fmt, parentMessage, toLocalInput, waLink } from "@/lib/format";
import Icon from "@/components/Icon";
import Avatar from "@/components/Avatar";
import DecisionModal from "@/components/DecisionModal";
import Toast from "@/components/Toast";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function PengajuanPage({ searchParams }) {
  const wali = await requireUser("WALI");
  const q = (searchParams?.q || "").trim();
  const type = ["Pulang", "Keluar", "Menginap"].includes(searchParams?.type) ? searchParams.type : "";
  const where = { tenantId: wali.tenantId, status: "PENDING" };
  if (type) where.type = type;
  if (q) where.student = { OR: [{ name: { contains: q } }, { loginId: { contains: q } }] };
  const [list, decidedToday] = await Promise.all([
    db.permit.findMany({ where, include: { student: { include: { roster: true } } }, orderBy: { createdAt: "asc" } }),
    db.permit.count({ where: { tenantId: wali.tenantId, decidedAt: { gte: new Date(Date.now() - 86400000) } } }),
  ]);

  return (
    <div className="stack">
      <Toast message={searchParams?.ok} />
      <div className="between wrap">
        <div><h1>Pengajuan izin</h1>{q && <p className="muted">Hasil pencarian "{q}"</p>}</div>
        <div className="pills"><span className="pill amber">{list.length} menunggu</span><span className="pill green">{decidedToday} diputuskan 24 jam terakhir</span></div>
      </div>

      <div className="seg-tabs">
        {[["", "Semua"], ["Pulang", "Pulang"], ["Keluar", "Keluar"], ["Menginap", "Menginap"]].map(([k, l]) => (
          <Link key={l} href={`/wali/pengajuan${k ? `?type=${k}` : ""}`} className={type === k ? "on" : ""}>{l}</Link>
        ))}
      </div>

      {list.length === 0 && (
        <div className="card empty"><span className="empty-ico"><Icon name="check" size={26} /></span><h2>Tidak ada pengajuan</h2><p className="muted">Semua pengajuan sudah diputuskan.</p></div>
      )}

      <div className="grid cols-2 stagger">
        {list.map((p) => {
          const roster = p.student.roster;
          return (
            <article className="req card" key={p.id}>
              <header>
                <Avatar name={p.student.name} size={44} />
                <div className="grow"><strong>{p.student.name}</strong><small>{roster?.kelas}{roster?.kamar ? ` · Kamar ${roster.kamar}` : ""} · NIS {p.student.loginId}</small></div>
                <span className="badge PENDING">Menunggu</span>
              </header>
              <div className="chips"><span className="chip">{p.type}</span><span className="chip">{p.category}</span></div>
              <p className="reason">{p.reason}</p>
              <dl className="mini">
                <dt>Tujuan</dt><dd>{p.destination}</dd>
                <dt>Rencana keluar</dt><dd>{fmt(p.plannedOut)}</dd>
                <dt>Rencana kembali</dt><dd>{fmt(p.plannedReturn)}</dd>
                <dt>Diajukan</dt><dd>{fmt(p.createdAt)}</dd>
              </dl>
              <footer>
                {roster && (
                  <a className="btn sm wa" href={waLink(roster.parentPhone, parentMessage(p.student.name, p.reason))} target="_blank" rel="noopener noreferrer">
                    <Icon name="chat" size={16} /> Chat orang tua
                  </a>
                )}
                <Link href={`/wali/izin/${p.id}`} className="btn sm ghost-d">Detail</Link>
                <DecisionModal permitId={p.id} mode="REJECT" studentName={p.student.name} label="Tolak" className="btn sm red" />
                <DecisionModal permitId={p.id} mode="APPROVE" studentName={p.student.name} defaultReturn={toLocalInput(p.plannedReturn)} label="Setujui" className="btn sm green" />
              </footer>
            </article>
          );
        })}
      </div>

      <div className="note amber"><Icon name="info" size={18} /><div><strong>Alasan meragukan?</strong><small>Tekan "Chat orang tua" untuk membuka WhatsApp ke nomor orang tua dengan pesan konfirmasi yang sudah terisi, lalu putuskan.</small></div></div>
    </div>
  );
}
