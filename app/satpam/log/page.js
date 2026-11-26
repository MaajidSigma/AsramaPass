import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fmt } from "@/lib/format";
import Avatar from "@/components/Avatar";
import Badge from "@/components/Badge";
import Icon from "@/components/Icon";

export const dynamic = "force-dynamic";

const TYPES = [["", "Semua"], ["OUT", "Keluar"], ["IN", "Kembali"], ["DENIED", "Ditahan"], ["VIOLATION", "Pelanggaran"]];
const BADGE = { OUT: ["Keluar", "OUT"], IN: ["Kembali", "RETURNED"], DENIED: ["Ditahan", "PENDING"], VIOLATION: ["Pelanggaran", "REJECTED"] };

export default async function LogPage({ searchParams }) {
  const guard = await requireUser("SATPAM");
  const type = BADGE[searchParams?.type] ? searchParams.type : "";
  const q = (searchParams?.q || "").trim();
  const where = { tenantId: guard.tenantId };
  if (type) where.type = type;
  if (q) where.student = { OR: [{ name: { contains: q } }, { loginId: { contains: q } }] };
  const logs = await db.gateLog.findMany({ where, include: { student: { include: { roster: true } } }, orderBy: { createdAt: "desc" }, take: 60 });

  return (
    <div className="stack">
      <h1>Log gerbang</h1>
      <div className="between wrap">
        <div className="seg-tabs">
          {TYPES.map(([k, l]) => <Link key={l} href={`/satpam/log${k ? `?type=${k}` : ""}`} className={type === k ? "on" : ""}>{l}</Link>)}
        </div>
        <form action="/satpam/log" className="search">
          <Icon name="search" size={16} />
          {type && <input type="hidden" name="type" value={type} />}
          <input name="q" defaultValue={q} placeholder="Cari nama atau NIS" />
        </form>
      </div>
      <section className="card">
        {logs.length === 0 && <p className="muted center pad">Tidak ada catatan.</p>}
        <div className="stagger">
          {logs.map((l) => (
            <div className="row" key={l.id}>
              <div className="who-row"><Avatar name={l.student?.name || "?"} size={36} /><div><strong>{l.student?.name ?? "-"}</strong><small>{l.student?.roster?.kelas}{l.note ? ` · ${l.note}` : ""}</small></div></div>
              <div className="actions"><Badge status={BADGE[l.type][1]} label={BADGE[l.type][0]} /><time className="muted small">{fmt(l.createdAt)}</time></div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
