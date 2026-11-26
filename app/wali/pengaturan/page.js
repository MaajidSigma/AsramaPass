import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import SettingsForm from "@/components/SettingsForm";
import Icon from "@/components/Icon";

export const dynamic = "force-dynamic";

export default async function Pengaturan() {
  const wali = await requireUser("WALI");
  const t = await db.tenant.findUnique({ where: { id: wali.tenantId } });
  return (
    <div className="stack">
      <h1>Pengaturan asrama</h1>
      <div className="grid cols-2 wide-left">
        <SettingsForm defaults={{ curfewTime: t.curfewTime, monthlyQuota: t.monthlyQuota, announcement: t.announcement }} />
        <aside className="card stack-s">
          <h2>Tentang pengaturan</h2>
          <div className="note blue"><Icon name="moon" size={18} /><div><strong>Jam malam</strong><small>Ditampilkan di pengumuman siswa dan sidebar wali asrama.</small></div></div>
          <div className="note amber"><Icon name="shield" size={18} /><div><strong>Kuota izin</strong><small>Siswa tidak bisa mengajukan izin baru jika kuota bulan ini habis.</small></div></div>
          <div className="note green"><Icon name="sparkle" size={18} /><div><strong>Pengumuman</strong><small>Langsung tampil di beranda siswa begitu disimpan.</small></div></div>
        </aside>
      </div>
    </div>
  );
}
