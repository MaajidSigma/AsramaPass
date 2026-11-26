import Link from "next/link";
import Logo from "./Logo";
import Clock from "./Clock";
import Notifier from "./Notifier";
import NavLink from "./NavLink";
import Avatar from "./Avatar";
import Icon from "./Icon";
import ThemeToggle from "./ThemeToggle";
import CommandPalette from "./CommandPalette";
import { logoutAction } from "@/app/actions";

const ITEMS = [
  { label: "Beranda", href: "/siswa", icon: "home", hint: "Halaman" },
  { label: "Ajukan izin", href: "/siswa/ajukan", icon: "file", hint: "Halaman" },
  { label: "Status & tiket QR", href: "/siswa/status", icon: "qr", hint: "Halaman" },
  { label: "Riwayat izin", href: "/siswa/riwayat", icon: "history", hint: "Halaman" },
  { label: "Akun saya", href: "/siswa/akun", icon: "user", hint: "Halaman" },
];

export default function SiswaHeader({ user }) {
  return (
    <header className="hdr">
      <div className="hdr-in">
        <Logo />
        <nav className="hnav">
          <NavLink href="/siswa" exact>Beranda</NavLink>
          <NavLink href="/siswa/ajukan">Ajukan izin</NavLink>
          <NavLink href="/siswa/status">Status &amp; tiket</NavLink>
          <NavLink href="/siswa/riwayat">Riwayat</NavLink>
        </nav>
        <div className="hdr-right">
          <CommandPalette items={ITEMS} />
          <Clock className="clock" />
          <ThemeToggle />
          <Notifier />
          <Link href="/siswa/akun" className="who" title="Akun saya"><Avatar name={user.name} size={34} /><strong>{user.name}</strong></Link>
          <form action={logoutAction}>
            <button className="icon-btn" aria-label="Keluar" title="Keluar"><Icon name="logout" /></button>
          </form>
        </div>
      </div>
    </header>
  );
}
