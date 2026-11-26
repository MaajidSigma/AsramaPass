import Scanner from "@/components/Scanner";
import Icon from "@/components/Icon";

export const metadata = { title: "Pindai QR · AsramaPass" };

export default function ScanPage() {
  return (
    <div className="stack scan-page">
      <h1>Pindai QR tiket</h1>
      <Scanner />
      <form action="/satpam/cek" className="card manual">
        <label>Masukkan NIS manual
          <div className="field"><Icon name="id" className="lead" /><input name="q" inputMode="numeric" placeholder="Contoh: 22231001" required /></div>
        </label>
        <button className="btn primary"><Icon name="search" size={17} /> Cari</button>
      </form>
      <p className="muted small center">Kamera butuh localhost atau HTTPS. Jika tidak jalan, pakai input NIS manual.</p>
    </div>
  );
}
