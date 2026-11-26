import { db } from "@/lib/db";
import { fmt } from "@/lib/format";

export async function notify({ tenantId, toRole = null, toUserId = null, message, href = null }) {
  return db.notification.create({ data: { tenantId, toRole, toUserId, message, href } });
}

// Deteksi keterlambatan: siswa berstatus OUT yang sudah lewat jadwal kembali.
// Dipanggil setiap kali ada yang membuka/polling notifikasi (pengganti cron job untuk MVP).
export async function checkLate(tenantId) {
  const late = await db.permit.findMany({
    where: { tenantId, status: "OUT", lateNotified: false, expectedReturn: { lt: new Date() } },
    include: { student: true },
  });
  for (const p of late) {
    const claimed = await db.permit.updateMany({
      where: { id: p.id, lateNotified: false },
      data: { lateNotified: true },
    });
    if (claimed.count !== 1) continue;
    const message = `${p.student.name} melewati batas kembali (${fmt(p.expectedReturn)}).`;
    await notify({ tenantId, toRole: "WALI", message, href: `/wali/izin/${p.id}` });
    await notify({ tenantId, toRole: "SATPAM", message, href: "/satpam" });
  }
}
