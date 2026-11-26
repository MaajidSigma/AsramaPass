"use client";
import { useFormState } from "react-dom";
import { updateSettingsAction } from "@/app/actions";
import SubmitButton from "./SubmitButton";
import Icon from "./Icon";

export default function SettingsForm({ defaults }) {
  const [state, action] = useFormState(updateSettingsAction, null);
  return (
    <form action={action} className="card form">
      <h2>Aturan asrama</h2>
      <div className="grid cols-2">
        <label>Jam malam
          <div className="field"><Icon name="moon" className="lead" /><input type="time" name="curfewTime" defaultValue={defaults.curfewTime} required /></div>
        </label>
        <label>Kuota izin per siswa per bulan
          <input type="number" name="monthlyQuota" min={1} max={10} defaultValue={defaults.monthlyQuota} required />
        </label>
      </div>
      <label>Pengumuman untuk siswa
        <textarea name="announcement" rows={4} maxLength={300} defaultValue={defaults.announcement ?? ""} placeholder="Contoh: Libur akhir semester, izin pulang dibuka mulai Jumat." />
        <small className="muted">Tampil di beranda semua siswa. Kosongkan untuk menghapus.</small>
      </label>
      {state?.error && <p className="error shake" key={state.error}><Icon name="alert" size={16} /> {state.error}</p>}
      {state?.ok && <p className="success slide-in" key={state.ok + Math.random()}><Icon name="check" size={16} /> {state.ok}</p>}
      <SubmitButton>Simpan pengaturan</SubmitButton>
    </form>
  );
}
