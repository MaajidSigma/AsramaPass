import Logo from "./Logo";
import Icon from "./Icon";
import HeroScene from "./HeroScene";
import ThemeToggle from "./ThemeToggle";
import GridBackground from "./GridBackground";
import { qrSvg } from "@/lib/qr";

export default async function AuthShell({ children }) {
  const qr = await qrSvg("AP.DEMO.ASRAMAPASS");
  return (
    <main className="auth">
      <section className="auth-hero">
        <div className="hero-bg" aria-hidden="true">
          <span className="hring r1" /><span className="hring r2" /><span className="hring r3" />
          <span className="orb o1" /><span className="orb o2" /><span className="orb o3" />
        </div>
        <Logo light />
        <HeroScene qr={qr} />
        <small className="hero-foot">© 2026 AsramaPass · Sistem izin asrama digital</small>
      </section>
      <section className="auth-form">
        <div className="auth-top"><ThemeToggle /></div>
        <span className="form-deco a" aria-hidden="true" /><span className="form-deco b" aria-hidden="true" />
        <div className="auth-stack">
          {children}
          <ul className="trust">
            <li><Icon name="lock" size={15} /> Password terenkripsi</li>
            <li><Icon name="shield" size={15} /> QR bertanda tangan</li>
            <li><Icon name="users" size={15} /> Hanya siswa terdaftar</li>
          </ul>
        </div>
      </section>
      <GridBackground variant="auth" />
    </main>
  );
}
