import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { decideAction } from "@/app/actions";
import { fmt, parentMessage, remaining, toLocalInput, waLink } from "@/lib/format";
import Icon from "@/components/Icon";
import Avatar from "@/components/Avatar";
import Badge from "@/components/Badge";
import SubmitButton from "@/components/SubmitButton";

export const dynamic = "force-dynamic";

export default async function PermitDetail({ params, searchParams }) {
  const wali = await requireUser("WALI");
  const p = await db.permit.findFirst({
    where: { id: params.id, tenantId: wali.tenantId },
    include: { student: { include: { roster: true } }, approver: true },
  });
  if (!p) notFound();
  const roster = p.student.roster;
  const r = p.status === "OUT" ? remaining(p.expectedReturn) : null;

  return (
    <div className="stack">
      <Link href="/wali/pengajuan" className="link back"><Icon name="back" size={16} /> Kembali</Link>
      <div className="grid cols-2 wide-left">
        <section className="card stack-s">
          <div className="between">
            <div className="who-row">
              <Avatar name={p.student.name} size={52} />
              <div><h1>{p.student.name}</h1><small className="muted">{roster?.kelas}{roster?.kamar ? ` · Kamar ${roster.kamar}` : ""} · NIS {p.student.loginId}</small></div>
            </div>
            <Badge status={p.status} late={r?.late} />
          </div>
          <div className="chips"><span className="chip">{p.type}</span><span className="chip">{p.category}</span></div>
          <p className="reason">{p.reason}</p>
          <dl className="mini">
            <dt>Tujuan</dt><dd>{p.destination}</dd>
            <dt>Rencana keluar</dt><dd>{fmt(p.plannedOut)}</dd>
            <dt>Rencana kembali</dt><dd>{fmt(p.plannedReturn)}</dd>
            <dt>Diajukan</dt><dd>{fmt(p.createdAt)}</dd>
            {p.decidedAt && (<><dt>Diputuskan</dt><dd>{fmt(p.decidedAt)} oleh {p.approver?.name}</dd></>)}
            {p.waliNote && (<><dt>Catatan wali</dt><dd>{p.waliNote}</dd></>)}
            {p.expectedReturn && (<><dt>Batas kembali</dt><dd>{fmt(p.expectedReturn)}{r ? ` (${r.text})` : ""}</dd></>)}
            {p.outAt && (<><dt>Keluar gerbang</dt><dd>{fmt(p.outAt)}</dd></>)}
            {p.returnedAt && (<><dt>Kembali</dt><dd>{fmt(p.returnedAt)}</dd></>)}
          </dl>
          {roster && (
            <div>
              <a className="btn wa" href={waLink(roster.parentPhone, parentMessage(p.student.name, p.reason))} target="_blank" rel="noopener noreferrer">
                <Icon name="chat" size={17} /> Chat orang tua via WhatsApp
              </a>
              <p className="muted small">Nomor dari data sekolah, pesan konfirmasi sudah terisi otomatis.</p>
            </div>
          )}
        </section>

        {p.status === "PENDING" ? (
          <form action={decideAction} className="card form">
            <h2>Keputusan</h2>
            {searchParams?.error && <p className="error shake">{searchParams.error}</p>}
            <input type="hidden" name="permitId" value={p.id} />
            <label>Catatan untuk siswa
              <textarea name="note" rows={3} defaultValue="Silakan" />
            </label>
            <label>Harus kembali ke asrama (WIB)
              <input type="datetime-local" name="expectedReturn" defaultValue={toLocalInput(p.plannedReturn)} />
            </label>
            <p className="muted small">Wajib diisi jika izin disetujui. Terisi otomatis dari rencana siswa, silakan ubah.</p>
            <div className="actions">
              <SubmitButton className="btn green" name="decision" value="APPROVE"><Icon name="check" size={16} /> Setujui</SubmitButton>
              <button className="btn red" name="decision" value="REJECT"><Icon name="x" size={16} /> Tolak</button>
            </div>
          </form>
        ) : (
          <section className="card"><h2>Keputusan</h2><p className="muted">Izin ini sudah diputuskan.</p></section>
        )}
      </div>
    </div>
  );
}
