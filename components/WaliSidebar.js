import Link from "next/link";
import Logo from "./Logo";
import NavLink from "./NavLink";
import Clock from "./Clock";
import Avatar from "./Avatar";
import Icon from "./Icon";
import { logoutAction } from "@/app/actions";

export default function WaliSidebar({ user, pending, curfew }) {
  return (
    <aside className="side">
      <Logo light />
      <nav className="side-nav">
        <NavLink href="/wali" exact><Icon name="grid" />Dashboard</NavLink>
        <NavLink href="/wali/pengajuan"><Icon name="file" />Pengajuan izin{pending > 0 && <em className="count">{pending}</em>}</NavLink>
        <NavLink href="/wali/keluar"><Icon name="door" />Siswa sedang keluar</NavLink>
        <NavLink href="/wali/siswa"><Icon name="users" />Data siswa</NavLink>
        <NavLink href="/wali/riwayat"><Icon name="history" />Riwayat</NavLink>
        <NavLink href="/wali/pengaturan"><Icon name="sliders" />Pengaturan</NavLink>
      </nav>
      <div className="side-bottom">
        <div className="clock-card">
          <small>Waktu sekarang</small>
          <Clock className="big-clock" />
          <small>Jam malam {curfew}</small>
        </div>
        <div className="side-user">
          <Link href="/wali/akun" className="side-me" title="Akun saya"><Avatar name={user.name} size={34} /><div><strong>{user.name}</strong><small>Wali Asrama</small></div></Link>
          <form action={logoutAction}><button className="icon-btn dark" aria-label="Keluar" title="Keluar"><Icon name="logout" size={17} /></button></form>
        </div>
      </div>
    </aside>
  );
}
