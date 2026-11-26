import { requireUser } from "@/lib/auth";
import Logo from "@/components/Logo";
import Clock from "@/components/Clock";
import Notifier from "@/components/Notifier";
import NavLink from "@/components/NavLink";
import Icon from "@/components/Icon";
import ThemeToggle from "@/components/ThemeToggle";
import CommandPalette from "@/components/CommandPalette";
import Avatar from "@/components/Avatar";
import Link from "next/link";
import { logoutAction } from "@/app/actions";

const ITEMS = [
  { label: "Beranda gerbang", href: "/satpam", icon: "home", hint: "Halaman" },
  { label: "Pindai QR", href: "/satpam/scan", icon: "camera", hint: "Halaman" },
  { label: "Cari NIS siswa", href: "/satpam/cek", icon: "search", hint: "Halaman" },
  { label: "Log gerbang", href: "/satpam/log", icon: "list", hint: "Halaman" },
  { label: "Akun saya", href: "/satpam/akun", icon: "user", hint: "Halaman" },
];

export default async function SatpamLayout({ children }) {
  const user = await requireUser("SATPAM");
  return (
    <>
      <header className="hdr">
        <div className="hdr-in">
          <Logo sub="Pos Keamanan Utama" />
          <nav className="hnav">
            <NavLink href="/satpam" exact>Beranda</NavLink>
            <NavLink href="/satpam/scan">Pindai QR</NavLink>
            <NavLink href="/satpam/cek">Cari NIS</NavLink>
            <NavLink href="/satpam/log">Log gerbang</NavLink>
          </nav>
          <div className="hdr-right">
            <CommandPalette items={ITEMS} />
            <Clock className="clock" />
            <ThemeToggle />
            <Notifier />
            <Link href="/satpam/akun" className="who" title="Akun saya"><Avatar name={user.name} size={34} /><strong>{user.name}</strong></Link>
            <form action={logoutAction}><button className="icon-btn" aria-label="Keluar" title="Keluar"><Icon name="logout" /></button></form>
          </div>
        </div>
      </header>
      <main className="container narrow">{children}</main>
    </>
  );
}
