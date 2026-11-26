import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { verifyTicket } from "@/lib/qr";
import { markOutAction, markInAction, deniedAction } from "@/app/actions";
import { fmt, remaining } from "@/lib/format";
import Icon from "@/components/Icon";
import Avatar from "@/components/Avatar";
import Badge from "@/components/Badge";

export const dynamic = "force-dynamic";

const WHY = {
  PENDING: "Izin belum diputuskan wali asrama.",
  REJECTED: "Izin ditolak oleh wali asrama.",
  RETURNED: "Izin sudah selesai, siswa sudah kembali.",
};

async function resolve(q, tenantId) {
  if (!q) return { kind: "empty" };
  let permit = null;
  let student = null;
  const include = { student: { include: { roster: true } }, approver: true };

  if (q.startsWith("AP.")) {
    const pid = verifyTicket(q);
    if (!pid) return { kind: "invalid", message: "QR tidak valid atau dipalsukan." };
    permit = await db.permit.findFirst({ where: { id: pid, tenantId }, include });
    if (!permit) return { kind: "invalid", message: "Tiket tidak ditemukan." };
    student = permit.student;
  } else {
    student = await db.user.findFirst({ where: { tenantId, loginId: q, role: "SISWA" }, include: { roster: true } });
    if (!student) return { kind: "notfound" };
    permit = await db.permit.findFirst({ where: { studentId: student.id }, orderBy: { createdAt: "desc" }, include });
  }
  if (permit && ["APPROVED", "OUT"].includes(permit.status)) return { kind: "ok", permit, student };
  return { kind: "denied", student, permit };
}

export default async function CekPage({ searchParams }) {
  const guard = await requireUser("SATPAM");
  const q = (searchParams?.q || "").trim();
  const res = await resolve(q, guard.tenantId);

  return (
    <div className="stack">
      <h1>Cek izin siswa</h1>
      <form className="card manual" action="/satpam/cek">
        <div className="field grow"><Icon name="search" className="lead" /><input name="q" defaultValue={q.startsWith("AP.") ? "" : q} placeholder="Masukkan NIS" inputMode="numeric" /></div>
        <button className="btn primary">Cari</button>
      </form>

      {res.kind === "empty" && <div className="card empty"><span className="empty-ico"><Icon name="qr" size={26} /></span><p className="muted">Masukkan NIS atau pindai QR untuk melihat status izin.</p></div>}
      {res.kind === "invalid" && <div className="result bad pop-in"><Icon name="alert" size={26} /><div><strong>{res.message}</strong><small>Jangan izinkan siswa keluar. Minta siswa menunjukkan tiket dari akunnya.</small></div></div>}
      {res.kind === "notfound" && <div className="result bad pop-in"><Icon name="alert" size={26} /><div><strong>NIS tidak ditemukan</strong><small>NIS belum terdaftar atau akun siswa belum dibuat, jadi tidak ada izin.</small></div></div>}

      {(res.kind === "ok" || res.kind === "denied") && (() => {
        const { student, permit } = res;
        const good = res.kind === "ok";
        const r = permit?.status === "OUT" ? remaining(permit.expectedReturn) : null;
        return (
          <div className="card result-card pop-in">
            <div className="between">
              <div className="who-row"><Avatar name={student.name} size={52} /><div><h2>{student.name}</h2><small className="muted">NIS {student.loginId} · {student.roster?.kelas}</small></div></div>
              <span className={"badge " + (good ? "APPROVED" : "REJECTED")}>{good ? "Tiket valid" : "Tidak valid"}</span>
            </div>

            <div className={"verdict " + (good ? "good" : "bad")}>
              <Icon name={good ? "check" : "x"} size={26} />
              <strong>{good ? "Disetujui (APPROVED)" : "TIDAK Disetujui (DITOLAK)"}</strong>
            </div>

            {good ? (
              <>
                <dl className="mini">
                  <dt>Jenis izin</dt><dd>{permit.type} · {permit.category}</dd>
                  <dt>Tujuan</dt><dd>{permit.destination}</dd>
                  <dt>Harus kembali</dt><dd>{fmt(permit.expectedReturn)}{r ? ` (${r.text})` : ""}</dd>
                  <dt>Catatan wali</dt><dd>{permit.waliNote || "-"}</dd>
                  <dt>Disetujui oleh</dt><dd>{permit.approver?.name ?? "-"}</dd>
                  <dt>Status</dt><dd><Badge status={permit.status} late={r?.late} /></dd>
                </dl>
                <div className="actions">
                  <form action={markOutAction}><input type="hidden" name="permitId" value={permit.id} /><button className="btn primary lg" disabled={permit.status !== "APPROVED"}><Icon name="logout" /> Catat siswa KELUAR</button></form>
                  <form action={markInAction}><input type="hidden" name="permitId" value={permit.id} /><button className="btn green lg" disabled={permit.status !== "OUT"}><Icon name="check" /> Catat siswa KEMBALI</button></form>
                </div>
              </>
            ) : (
              <>
                <p className="error">{permit ? WHY[permit.status] : "Tidak ada izin atas nama siswa ini."} Jangan izinkan siswa keluar.</p>
                <div className="actions">
                  <form action={deniedAction}><input type="hidden" name="studentId" value={student.id} /><input type="hidden" name="kind" value="contact" /><button className="btn amber lg"><Icon name="phone" /> Hubungi wali asrama</button></form>
                  <form action={deniedAction}><input type="hidden" name="studentId" value={student.id} /><input type="hidden" name="kind" value="violation" /><button className="btn red-l lg"><Icon name="alert" /> Catat sebagai pelanggaran</button></form>
                </div>
              </>
            )}
          </div>
        );
      })()}
    </div>
  );
}
