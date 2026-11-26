"use client";
import { useEffect, useState } from "react";
import { useFormState } from "react-dom";
import { createPermitAction } from "@/app/actions";
import { CATEGORIES } from "@/lib/format";
import SubmitButton from "./SubmitButton";
import Icon from "./Icon";

const TYPES = [
  ["Pulang", "home2", "Pulang ke rumah"],
  ["Keluar", "door", "Keluar sementara"],
  ["Menginap", "moon", "Menginap di luar"],
];
const TEMPLATES = [
  ["Keluarga sakit", "Keluarga sakit", "Anggota keluarga saya sedang sakit dan perlu ditemani."],
  ["Acara keluarga", "Acara keluarga", "Ada acara keluarga yang harus saya hadiri."],
  ["Kontrol dokter", "Berobat", "Kontrol ke dokter sesuai jadwal."],
  ["Beli keperluan", "Urusan sekolah", "Membeli perlengkapan sekolah yang dibutuhkan."],
];
const DURATIONS = [["+3 jam", 3], ["+1 hari", 24], ["+2 hari", 48], ["+3 hari", 72]];
const KEY = "ap-draft-permit";

const show = (v) => (v ? v.replace("T", " ") : "-");
const pad = (n) => String(n).padStart(2, "0");
const toInput = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
const EMPTY = { type: "Pulang", category: "", destination: "", plannedOut: "", plannedReturn: "", reason: "", agree: false };

export default function PermitForm({ quota }) {
  const [state, action] = useFormState(createPermitAction, null);
  const [f, setF] = useState(EMPTY);
  const [restored, setRestored] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  useEffect(() => {
    try {
      const d = JSON.parse(localStorage.getItem(KEY) || "null");
      if (d && (d.reason || d.destination || d.category)) { setF({ ...EMPTY, ...d, agree: false }); setRestored(true); }
    } catch {}
  }, []);
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(f)); } catch {}
  }, [f, state]);

  function nowPlus(h, base) {
    const b = base ? new Date(base) : new Date();
    return toInput(new Date(b.getTime() + h * 3600000));
  }
  function quick(h) {
    setF((s) => {
      const out = s.plannedOut || nowPlus(1);
      return { ...s, plannedOut: out, plannedReturn: toInput(new Date(new Date(out).getTime() + h * 3600000)) };
    });
  }
  function clearDraft() { setF(EMPTY); setRestored(false); try { localStorage.removeItem(KEY); } catch {} }

  const filled = f.agree && f.reason.length >= 5 && f.plannedOut && f.plannedReturn && f.category && f.destination;
  const step = filled ? 3 : f.category || f.destination || f.reason ? 2 : 1;
  const steps = ["Pilih jenis", "Isi detail", "Konfirmasi"];
  const pct = Math.round(([f.category, f.destination, f.plannedOut, f.plannedReturn, f.reason.length >= 5, f.agree].filter(Boolean).length / 6) * 100);

  return (
    <form action={action} className="stack">
      <ol className="stepper">
        {steps.map((s, i) => (
          <li key={s} className={i + 1 < step ? "done" : i + 1 === step ? "now" : ""}>
            <span>{i + 1 < step ? <Icon name="check" size={13} /> : i + 1}</span>{s}
          </li>
        ))}
        <span className="stepper-bar"><i style={{ width: `${((step - 1) / 2) * 100}%` }} /></span>
      </ol>
      {restored && (
        <p className="info slide-in"><Icon name="info" size={16} /> Draf pengajuan sebelumnya dipulihkan.
          <button type="button" className="link" onClick={clearDraft}>Hapus draf</button></p>
      )}

      <div className="grid cols-2 wide-left">
        <section className="card form">
          <h2>Ajukan izin</h2>
          <span className="lbl">Jenis izin</span>
          <div className="type-grid">
            {TYPES.map(([k, ico, sub]) => (
              <label key={k} className={"type-card" + (f.type === k ? " on" : "")}>
                <input type="radio" name="type" value={k} checked={f.type === k} onChange={set("type")} />
                <Icon name={ico} size={22} /><strong>{k}</strong><small>{sub}</small>
              </label>
            ))}
          </div>

          <span className="lbl">Alasan cepat <small className="muted">(klik untuk mengisi otomatis)</small></span>
          <div className="chips-btn">
            {TEMPLATES.map(([label, cat, text]) => (
              <button type="button" key={label} className={f.category === cat && f.reason === text ? "on" : ""} onClick={() => setF((s) => ({ ...s, category: cat, reason: text }))}>
                <Icon name="sparkle" size={13} /> {label}
              </button>
            ))}
          </div>

          <div className="grid cols-2">
            <label>Kategori alasan
              <select name="category" value={f.category} onChange={set("category")} required>
                <option value="" disabled>Pilih kategori</option>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label>Tujuan
              <div className="field"><Icon name="pin" className="lead" /><input name="destination" value={f.destination} onChange={set("destination")} placeholder="Contoh: Rumah, Bogor" required /></div>
            </label>
          </div>
          <div className="grid cols-2">
            <label>Rencana keluar
              <input type="datetime-local" name="plannedOut" value={f.plannedOut} onChange={set("plannedOut")} required />
            </label>
            <label>Rencana kembali
              <input type="datetime-local" name="plannedReturn" value={f.plannedReturn} onChange={set("plannedReturn")} required />
            </label>
          </div>
          <div className="chips-btn small">
            <span className="muted small">Durasi cepat:</span>
            {DURATIONS.map(([l, h]) => <button type="button" key={l} onClick={() => quick(h)}>{l}</button>)}
          </div>
          <label>Alasan lengkap
            <textarea name="reason" rows={4} maxLength={300} value={f.reason} onChange={set("reason")} placeholder="Contoh: Ibu sedang dirawat di rumah sakit" required />
            <small className="muted right">{f.reason.length}/300</small>
          </label>
          <label className="check"><input type="checkbox" name="agree" checked={f.agree} onChange={set("agree")} /> Saya menyatakan alasan di atas benar. Wali asrama boleh mengonfirmasi ke orang tua saya.</label>
          {state?.error && <p className="error shake" key={state.error}><Icon name="alert" size={16} /> {state.error}</p>}
          <SubmitButton className="btn primary lg">Kirim pengajuan izin <Icon name="arrow" /></SubmitButton>
        </section>

        <aside className="card summary">
          <div className="between"><h2>Ringkasan pengajuan</h2><span className="pct">{pct}%</span></div>
          <div className="progress"><i style={{ width: `${pct}%` }} /></div>
          <dl>
            <dt>Jenis</dt><dd>{f.type}</dd>
            <dt>Kategori</dt><dd>{f.category || "-"}</dd>
            <dt>Tujuan</dt><dd>{f.destination || "-"}</dd>
            <dt>Keluar</dt><dd>{show(f.plannedOut)}</dd>
            <dt>Kembali</dt><dd>{show(f.plannedReturn)}</dd>
          </dl>
          <div className="note amber"><Icon name="info" size={18} /><div><strong>Keputusan di tangan wali asrama</strong><small>Jam kembali resmi ditetapkan wali asrama setelah mempertimbangkan rencanamu.</small></div></div>
          <div className="quota-bar"><span>Kuota bulan ini</span><b>{quota.used}/{quota.quota}</b></div>
        </aside>
      </div>
    </form>
  );
}
