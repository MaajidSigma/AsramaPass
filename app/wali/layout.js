import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import WaliSidebar from "@/components/WaliSidebar";
import Notifier from "@/components/Notifier";
import Icon from "@/components/Icon";
import ThemeToggle from "@/components/ThemeToggle";
import CommandPalette from "@/components/CommandPalette";

const ITEMS = [
  { label: "Dashboard", href: "/wali", icon: "grid", hint: "Halaman" },
  { label: "Pengajuan izin", href: "/wali/pengajuan", icon: "file", hint: "Halaman" },
  { label: "Siswa sedang keluar", href: "/wali/keluar", icon: "door", hint: "Halaman" },
  { label: "Data siswa", href: "/wali/siswa", icon: "users", hint: "Halaman" },
  { label: "Riwayat izin", href: "/wali/riwayat", icon: "history", hint: "Halaman" },
  { label: "Pengaturan asrama", href: "/wali/pengaturan", icon: "sliders", hint: "Halaman" },
  { label: "Akun saya", href: "/wali/akun", icon: "user", hint: "Halaman" },
  { label: "Unduh laporan CSV", href: "/api/export", icon: "download", hint: "Aksi" },
];

export default async function WaliLayout({ children }) {
  const user = await requireUser("WALI");
  const [pending, tenant] = await Promise.all([
    db.permit.count({ where: { tenantId: user.tenantId, status: "PENDING" } }),
    db.tenant.findUnique({ where: { id: user.tenantId } }),
  ]);
  return (
    <div className="shell">
      <WaliSidebar user={user} pending={pending} curfew={tenant?.curfewTime ?? "22:00"} />
      <div className="shell-main">
        <div className="shell-top">
          <form action="/wali/pengajuan" className="search">
            <Icon name="search" size={17} />
            <input name="q" placeholder="Cari nama siswa atau NIS" />
          </form>
          <div className="top-actions">
            <CommandPalette items={ITEMS} />
            <ThemeToggle />
            <Notifier />
          </div>
        </div>
        <div className="content">{children}</div>
      </div>
    </div>
  );
}
