import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { signTicket, qrSvg } from "@/lib/qr";
import { fmt, fmtDate, fmtTime, remaining } from "@/lib/format";
import Icon from "@/components/Icon";
import Timeline from "@/components/Timeline";
import Toast from "@/components/Toast";
import Badge from "@/components/Badge";
import Countdown from "@/components/Countdown";
import Confetti from "@/components/Confetti";
import PrintButton from "@/components/PrintButton";

export const dynamic = "force-dynamic";

export default async function StatusPage({ searchParams }) {
  const user = await requireUser("SISWA");
  const p = await db.permit.findFirst({
    where: { studentId: user.id },
    orderBy: { createdAt: "desc" },
    include: { approver: true },
  });
  const roster = user.rosterId ? await db.roster.findUnique({ where: { id: user.rosterId } }) : null;

  if (!p) {
    return (
      <div className="card empty">
        <span className="empty-ico"><Icon name="file" size={26} /></span>
        <h2>Belum ada pengajuan</h2>
        <p className="muted">Ajukan izin pertamamu, wali asrama akan langsung mendapat notifikasi.</p>
        <Link href="/siswa/ajukan" className="btn primary">Ajukan izin <Icon name="arrow" /></Link>
      </div>
    );
  }

  const live = ["APPROVED", "OUT"].includes(p.status);
  const approved = ["APPROVED", "OUT", "RETURNED"].includes(p.status);
  const r = p.status === "OUT" ? remaining(p.expectedReturn) : null;
  const qr = live ? await qrSvg(signTicket(p.id)) : null;

  const tone = p.status === "REJECTED" ? "red" : p.status === "PENDING" ? "amber" : "green";
  const title = {
    PENDING: "Menunggu keputusan wali asrama",
    REJECTED: "Izin kamu ditolak",
    APPROVED: "Izin kamu disetujui",
    OUT: r?.late ? "Kamu melewati batas kembali" : "Kamu sedang di luar asrama",
    RETURNED: "Selamat datang kembali",
  }[p.status];

  const items = [
    { title: "Pengajuan dikirim", desc: `${p.type} · ${p.category}`, time: fmt(p.createdAt), state: "done" },
    p.status === "PENDING"
      ? { title: "Wali asrama meninjau", desc: "Wali bisa mengonfirmasi ke orang tuamu.", state: "current" }
      : p.status === "REJECTED"
      ? { title: "Ditolak wali asrama", desc: p.waliNote ? `Catatan: ${p.waliNote}` : null, time: fmt(p.decidedAt), state: "bad" }
      : { title: "Disetujui wali asrama", desc: p.waliNote ? `Catatan: ${p.waliNote}` : null, time: fmt(p.decidedAt), state: "done" },
  ];
  if (p.status !== "REJECTED") {
    items.push({ title: "Keluar gerbang", desc: "Satpam memindai tiket QR-mu.", time: p.outAt ? fmt(p.outAt) : null, state: p.outAt ? "done" : p.status === "APPROVED" ? "current" : "todo" });
    items.push({ title: "Kembali ke asrama", desc: p.expectedReturn ? `Batas kembali ${fmt(p.expectedReturn)}` : null, time: p.returnedAt ? fmt(p.returnedAt) : null, state: p.returnedAt ? "done" : p.status === "OUT" ? "current" : "todo" });
  }

  return (
    <div className="grid cols-2 wide-left stack-gap">
      <Toast message={searchParams?.ok} />
      {p.status === "APPROVED" && <Confetti id={p.id} />}
      <section className="status-pane">
        <div className={"status-hero " + tone}>
          <span className={"big-ico pop " + tone}><Icon name={tone === "red" ? "x" : tone === "amber" ? "clock" : "check"} size={30} /></span>
          <div>
            <h1>{title}</h1>
            <p className="muted">{p.type} · {p.category} · {p.destination}</p>
          </div>
        </div>
        <div className="card"><Timeline items={items} /></div>
        {live && <p className="hp"><Icon name="phone" size={18} /> Izinmu disetujui: kamu boleh mengambil HP untuk dibawa pulang.</p>}
        {live && p.expectedReturn && <Countdown target={p.expectedReturn.toISOString()} start={(p.outAt ?? p.decidedAt)?.toISOString()} />}
        <div className="actions">
          <Link href="/siswa" className="btn ghost-d"><Icon name="back" /> Beranda</Link>
          {!live && p.status !== "PENDING" && <Link href="/siswa/ajukan" className="btn primary">Ajukan izin baru</Link>}
        </div>
      </section>

      <aside id="tiket" className="ticket-wrap">
        {live ? (
          <div className="ticket">
            <div className="ticket-top">
              <div><small>Tiket izin</small><strong>{p.type}</strong></div>
              <Badge status={p.status} late={r?.late} label={p.status === "OUT" ? "Di luar" : "Berlaku"} />
            </div>
            <div className="ticket-person"><strong>{user.name}</strong><small>{roster?.kelas}{roster?.kamar ? ` · Kamar ${roster.kamar}` : ""}</small></div>
            <div className="ticket-qr" dangerouslySetInnerHTML={{ __html: qr }} />
            <p className="center muted small">Tunjukkan QR ini ke satpam di gerbang</p>
            <div className="ticket-actions no-print"><PrintButton label="Cetak tiket" /></div>
            <dl className="ticket-dl">
              <dt>Harus kembali</dt><dd>{fmtDate(p.expectedReturn)}, {fmtTime(p.expectedReturn)}</dd>
              <dt>Disetujui oleh</dt><dd>{p.approver?.name ?? "-"}</dd>
            </dl>
          </div>
        ) : (
          <div className="ticket off">
            <Icon name="qr" size={44} />
            <strong>Tiket QR belum tersedia</strong>
            <small>{p.status === "PENDING" ? "Tiket muncul otomatis setelah wali asrama menyetujui." : "Tiket hanya aktif untuk izin yang sedang berjalan."}</small>
          </div>
        )}
      </aside>
    </div>
  );
}
