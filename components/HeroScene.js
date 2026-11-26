"use client";
import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";

const SLIDES = [
  ["shield", "Privat dan aman", "Pengajuanmu hanya dibaca wali asrama, bukan lewat PC mudabbir."],
  ["qr", "QR bertanda tangan", "Tiket tidak bisa dipalsukan dan dicek langsung ke database."],
  ["bell", "Notifikasi real-time", "Wali dan satpam langsung tahu saat izin disetujui atau siswa telat."],
  ["chat", "Konfirmasi orang tua", "Satu klik membuka WhatsApp dengan pesan yang sudah terisi."],
];
const TICKER = [
  "Rafli keluar gerbang 13:02", "Bagas kembali tepat waktu", "Izin Maajid disetujui wali asrama",
  "Dimas mengajukan izin berobat", "Zidan kembali 15 menit lebih awal", "Fikri mengajukan izin pulang",
];

export default function HeroScene({ qr }) {
  const root = useRef(null);
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const hero = root.current?.closest(".auth-hero");
    if (!hero) return;
    const move = (e) => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5) * 2);
      hero.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5) * 2);
    };
    hero.addEventListener("pointermove", move);
    return () => hero.removeEventListener("pointermove", move);
  }, []);
  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setSlide((s) => (s + 1) % SLIDES.length), 4200);
    return () => clearInterval(t);
  }, [paused]);

  return (
    <div className="scene" ref={root}>
      <div className="hero-copy">
        <h1>Izin keluar asrama,<br /><span>cepat &amp; tanpa bantuan.</span></h1>
        <p>Ajukan dari lab komputer, wali asrama memutuskan, satpam memindai QR. Semua tercatat rapi dan privat.</p>

        <div className="slides" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          {SLIDES.map(([ico, t, d], n) => (
            <div key={t} className={"slide" + (n === slide ? " on" : "")}>
              <span className="slide-ico"><Icon name={ico} size={20} /></span>
              <div><strong>{t}</strong><small>{d}</small></div>
            </div>
          ))}
          <div className="dots">
            {SLIDES.map(([, t], n) => <button key={t} type="button" aria-label={t} className={n === slide ? "on" : ""} onClick={() => setSlide(n)} />)}
          </div>
        </div>
      </div>

      <div className="fc fc-notif" style={{ "--d": 16 }}><div className="fc-in">
        <span className="fc-ico green"><Icon name="check" size={16} /></span>
        <div><strong>Izin disetujui</strong><small>Ust. Fuad · baru saja</small></div>
      </div></div>
      <div className="fc fc-scan" style={{ "--d": 26 }}><div className="fc-in">
        <span className="fc-ico blue"><Icon name="qr" size={16} /></span>
        <div><strong>Satpam memindai QR</strong><small>Maajid keluar · 14:02</small></div>
        <i className="live" />
      </div></div>
      <div className="fc fc-stat" style={{ "--d": 36 }}><div className="fc-in">
        <div><strong>58</strong><small>Siswa</small></div>
        <div><strong>3</strong><small>Di luar</small></div>
        <div><strong>0</strong><small>Terlambat</small></div>
      </div></div>
      <div className="fc fc-zap" style={{ "--d": 20 }}><div className="fc-in">
        <span className="fc-ico amber"><Icon name="zap" size={16} /></span>
        <div><strong>Proses &lt; 1 menit</strong><small>Tanpa kertas</small></div>
      </div></div>

      <div className="scene-bottom">
        <div className="mock">
          <div className="mock-ticket">
            <div className="mock-top">
              <span className="avatar sm" style={{ background: "#2563EB" }}>MP</span>
              <div><strong>Maajid Pratama</strong><small>XI SIJA 1 · Kamar A-12</small></div>
              <span className="badge APPROVED">Disetujui</span>
            </div>
            <div className="mock-body">
              <div className="mock-qr" dangerouslySetInnerHTML={{ __html: qr }} />
              <dl><dt>Jenis</dt><dd>Pulang</dd><dt>Kembali</dt><dd>Min, 16:00</dd></dl>
            </div>
          </div>
          <ul className="mock-steps">
            <li><Icon name="check" size={14} /> Siswa mengajukan</li>
            <li><Icon name="check" size={14} /> Wali menyetujui</li>
            <li><Icon name="check" size={14} /> Satpam memindai</li>
          </ul>
        </div>
        <div className="ticker" aria-hidden="true">
          <div className="ticker-track">
            {[...TICKER, ...TICKER].map((t, n) => <span key={n}><i />{t}</span>)}
          </div>
        </div>
      </div>
    </div>
  );
}
