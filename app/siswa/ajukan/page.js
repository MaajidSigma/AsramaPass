import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { quotaInfo } from "@/lib/quota";
import PermitForm from "@/components/PermitForm";
import Icon from "@/components/Icon";

export const dynamic = "force-dynamic";

export default async function AjukanPage() {
  const user = await requireUser("SISWA");
  const [q, active] = await Promise.all([
    quotaInfo(user),
    db.permit.findFirst({ where: { studentId: user.id, status: { in: ["PENDING", "APPROVED", "OUT"] } } }),
  ]);

  if (active || q.left <= 0) {
    return (
      <div className="card empty">
        <span className="empty-ico"><Icon name={active ? "clock" : "alert"} size={26} /></span>
        <h2>{active ? "Kamu masih punya izin yang berjalan" : "Kuota izin bulan ini habis"}</h2>
        <p className="muted">{active ? "Selesaikan atau tunggu keputusan izin sebelumnya." : `Batas ${q.quota} izin per bulan sudah terpakai. Hubungi wali asrama jika sangat mendesak.`}</p>
        <Link href="/siswa/status" className="btn primary">Lihat status <Icon name="arrow" /></Link>
      </div>
    );
  }
  return <PermitForm quota={{ used: q.used, quota: q.quota }} />;
}
