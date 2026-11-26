import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fmt } from "@/lib/format";
import HistoryList from "@/components/HistoryList";

export const dynamic = "force-dynamic";

export default async function RiwayatPage() {
  const user = await requireUser("SISWA");
  const permits = await db.permit.findMany({ where: { studentId: user.id }, orderBy: { createdAt: "desc" } });
  const items = permits.map((p) => ({
    id: p.id, type: p.type, category: p.category, destination: p.destination, note: p.waliNote, status: p.status,
    when: fmt(p.createdAt), text: `${p.type} ${p.category} ${p.destination} ${p.reason} ${p.waliNote ?? ""}`,
  }));
  return (
    <div className="stack">
      <div className="between"><h1>Riwayat izin</h1><Link href="/siswa/ajukan" className="btn primary sm">Ajukan izin baru</Link></div>
      <HistoryList items={items} />
    </div>
  );
}
