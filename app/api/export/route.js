import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { toLocalInput } from "@/lib/format";

export const dynamic = "force-dynamic";
const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
const t = (d) => (d ? toLocalInput(d).replace("T", " ") : "");

export async function GET() {
  const s = await getSession();
  if (!s || s.role !== "WALI") return new Response("Forbidden", { status: 403 });
  const list = await db.permit.findMany({
    where: { tenantId: s.tid },
    include: { student: { include: { roster: true } }, approver: true },
    orderBy: { createdAt: "desc" },
  });
  const head = ["NIS", "Nama", "Kelas", "Jenis", "Kategori", "Alasan", "Tujuan", "Diajukan", "Status", "Diputuskan oleh", "Batas kembali", "Keluar gerbang", "Kembali", "Catatan wali"];
  const rows = list.map((p) => [p.student.loginId, p.student.name, p.student.roster?.kelas, p.type, p.category, p.reason, p.destination, t(p.createdAt), p.status, p.approver?.name, t(p.expectedReturn), t(p.outAt), t(p.returnedAt), p.waliNote]);
  const csv = "\ufeff" + [head, ...rows].map((r) => r.map(esc).join(",")).join("\n");
  return new Response(csv, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="riwayat-izin-${t(new Date()).slice(0, 10)}.csv"` },
  });
}
