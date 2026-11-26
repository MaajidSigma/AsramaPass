import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { quotaInfo } from "@/lib/quota";
import { fmt, fmtTime, greeting, remaining } from "@/lib/format";
import Icon from "@/components/Icon";
import Ring from "@/components/Ring";
import Badge from "@/components/Badge";
import Countdown from "@/components/Countdown";

export const dynamic = "force-dynamic";

const DOT = { PENDING: "amber", APPROVED: "green", OUT: "blue", RETURNED: "slate", REJECTED: "red" };
const TEXT = {
  PENDING: "Pengajuan dikirim, menunggu wali asrama",
  APPROVED: "Izin disetujui wali asrama",
  OUT: "Kamu tercatat keluar gerbang",
  RETURNED: "Kamu tercatat kembali ke asrama",
  REJECTED: "Pengajuan ditolak wali asrama",
};

export default async function SiswaHome() {
  const user = await requireUser("SISWA");
  const [q, roster, permits] = await Promise.all([
    quotaInfo(user),
    user.rosterId ? db.roster.findUnique({ where: { id: user.rosterId } }) : null,
    db.permit.findMany({ where: { studentId: user.id }, orderBy: { createdAt: "desc" }, take: 5 }),
  ]);
  const active = permits.find((p) => ["PENDING", "APPROVED", "OUT"].includes(p.status));
  const canApply = !active && q.left > 0;
  const r = active?.status === "OUT" ? remaining(active.expectedReturn) : null;

  return (
    <div className="stack">
      <section className="hero-card">
        <span className="deco d1" /><span className="deco d2" />
        <div>
          <small className="soft">{greeting()},</small>
          <h1>{user.name}</h1>
          <p className="soft">{roster?.kelas}{roster?.kamar ? ` · Kamar ${roster.kamar}` : ""} · NIS {user.loginId}</p>
          {canApply ? (
            <Link href="/siswa/ajukan" className="btn white">Ajukan izin <Icon name="arrow" /></Link>
          ) : (
            <Link href="/siswa/status" className="btn white">{active ? "Lihat status izin" : "Kuota bulan ini habis"} <Icon name="arrow" /></Link>
          )}
        </div>
        <div className="quota">
          <small className="soft">Sisa kuota izin</small>
          <Ring value={q.left} max={q.quota} />
          <small className="soft">{q.left} izin tersisa bulan ini</small>
        </div>
      </section>

      {active && (
        <Link href="/siswa/status" className={"strip " + (r?.late ? "red" : DOT[active.status])}>
          <Icon name={active.status === "PENDING" ? "clock" : "qr"} />
          <span><strong>{active.type} · {active.category}</strong> · {TEXT[active.status]}</span>
          {active.status === "OUT" && active.expectedReturn && <Countdown target={active.expectedReturn.toISOString()} variant="chip" />}
          <Icon name="arrow" />
        </Link>
      )}

      <section className="tiles stagger">
        <Link href="/siswa/ajukan" className="tile primary"><span className="tile-ico"><Icon name="file" size={22} /></span><strong>Ajukan izin</strong><small>Isi form pengajuan</small></Link>
        <Link href="/siswa/status" className="tile"><span className="tile-ico amber"><Icon name="clock" size={22} /></span><strong>Status pengajuan</strong><small>Pantau keputusan wali</small></Link>
        <Link href="/siswa/status#tiket" className="tile"><span className="tile-ico green"><Icon name="qr" size={22} /></span><strong>Tiket QR saya</strong><small>Tunjukkan ke satpam</small></Link>
        <Link href="/siswa/riwayat" className="tile"><span className="tile-ico violet"><Icon name="history" size={22} /></span><strong>Riwayat izin</strong><small>Semua pengajuanmu</small></Link>
      </section>

      <div className="grid cols-2 wide-left">
        <section className="card">
          <h2>Aktivitas terbaru</h2>
          {permits.length === 0 && <p className="muted">Belum ada aktivitas. Ajukan izin pertamamu.</p>}
          <ul className="feed stagger">
            {permits.map((p) => (
              <li key={p.id}>
                <span className={"fdot " + DOT[p.status]} />
                <div><strong>{p.type} · {p.category}</strong><small>{TEXT[p.status]}</small></div>
                <time>{fmt(p.createdAt)}</time>
              </li>
            ))}
          </ul>
        </section>
        <section className="card">
          <h2>Pengumuman asrama</h2>
          {q.tenant?.announcement && <div className="note violet"><Icon name="sparkle" size={18} /><div><strong>Dari wali asrama</strong><small>{q.tenant.announcement}</small></div></div>}
          <div className="note amber"><Icon name="moon" size={18} /><div><strong>Jam malam {q.tenant?.curfewTime ?? "22:00"}</strong><small>Pastikan sudah di asrama sebelum jam malam kecuali sedang izin.</small></div></div>
          <div className="note blue"><Icon name="shield" size={18} /><div><strong>Izin dipegang wali asrama</strong><small>Pengajuanmu hanya dibaca wali asrama, bukan lewat PC mudabbir.</small></div></div>
          <div className="note green"><Icon name="phone" size={18} /><div><strong>HP boleh dibawa</strong><small>Setelah izin disetujui, kamu boleh mengambil HP sebelum pulang.</small></div></div>
        </section>
      </div>
    </div>
  );
}
