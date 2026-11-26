"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useFormState } from "react-dom";
import { resetPasswordAction } from "@/app/actions";
import Avatar from "./Avatar";
import Icon from "./Icon";
import SubmitButton from "./SubmitButton";

const FILTERS = [["ALL", "Semua"], ["DORM", "Di asrama"], ["OUT", "Di luar"], ["LATE", "Terlambat"], ["NOACC", "Belum aktivasi"]];
const STATUS = { DORM: ["Di asrama", "APPROVED"], OUT: ["Di luar", "OUT"], LATE: ["Terlambat", "LATE"] };

function ResetModal({ row, onClose }) {
  const [state, action] = useFormState(resetPasswordAction, null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [onClose]);
  return createPortal(
    <div className="modal-back" onClick={onClose}>
      <form action={action} className="modal" onClick={(e) => e.stopPropagation()}>
        <span className="big-ico sm amber"><Icon name="key" size={22} /></span>
        <h2>Reset password</h2>
        <p className="muted">{row.name} · NIS {row.nis}</p>
        {state?.temp ? (
          <>
            <p className="success"><Icon name="check" size={16} /> Password sementara dibuat. Catat sekarang, tidak akan ditampilkan lagi.</p>
            <div className="temp-pw"><code>{state.temp}</code>
              <button type="button" className="btn sm ghost-d" onClick={() => { navigator.clipboard?.writeText(state.temp); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
                <Icon name={copied ? "check" : "copy"} size={15} /> {copied ? "Tersalin" : "Salin"}
              </button></div>
            <p className="muted small">Minta siswa menggantinya lewat menu Akun saya setelah masuk.</p>
            <div className="actions end"><button type="button" className="btn primary" onClick={onClose}>Selesai</button></div>
          </>
        ) : (
          <>
            <p className="info"><Icon name="info" size={16} /> Password lama siswa akan diganti dengan password sementara yang acak.</p>
            <input type="hidden" name="studentId" value={row.userId} />
            {state?.error && <p className="error">{state.error}</p>}
            <div className="actions end"><button type="button" className="btn ghost-d" onClick={onClose}>Batal</button><SubmitButton className="btn amber">Buat password sementara</SubmitButton></div>
          </>
        )}
      </form>
    </div>, document.body);
}

export default function StudentTable({ rows }) {
  const [q, setQ] = useState("");
  const [f, setF] = useState("ALL");
  const [kelas, setKelas] = useState("");
  const [reset, setReset] = useState(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const kelasList = [...new Set(rows.map((r) => r.kelas))].sort();
  const list = rows.filter((r) =>
    (f === "ALL" || (f === "NOACC" ? !r.userId : r.status === f)) &&
    (!kelas || r.kelas === kelas) &&
    `${r.name} ${r.nis}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="stack">
      <div className="between wrap">
        <div className="seg-tabs">
          {FILTERS.map(([k, l]) => (
            <button key={k} type="button" className={f === k ? "on" : ""} onClick={() => setF(k)}>
              {l}<em>{rows.filter((r) => k === "ALL" || (k === "NOACC" ? !r.userId : r.status === k)).length}</em>
            </button>
          ))}
        </div>
        <div className="actions">
          <select className="sel-sm" value={kelas} onChange={(e) => setKelas(e.target.value)} aria-label="Filter kelas">
            <option value="">Semua kelas</option>
            {kelasList.map((k) => <option key={k}>{k}</option>)}
          </select>
          <div className="search"><Icon name="search" size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama atau NIS" /></div>
        </div>
      </div>
      <section className="card table-card">
        <div className="tbl">
          <div className="tr th five-s"><span>Siswa</span><span>Kelas</span><span>Status</span><span>Akun</span><span>Aksi</span></div>
          {list.length === 0 && <p className="muted pad center">Tidak ada siswa yang cocok.</p>}
          <div className="stagger" key={f + kelas + q}>
            {list.map((r) => (
              <div className="tr five-s" key={r.nis}>
                <span className="who-row"><Avatar name={r.name} size={34} /><span><strong>{r.name}</strong><small>NIS {r.nis}</small></span></span>
                <span>{r.kelas}{r.kamar ? <small>Kamar {r.kamar}</small> : null}</span>
                <span><span className={"badge " + STATUS[r.status][1]}>{STATUS[r.status][0]}</span></span>
                <span>{r.userId ? <span className="badge APPROVED">Aktif</span> : <span className="badge PENDING">Belum daftar</span>}</span>
                <span className="actions">
                  <a className="btn sm wa" href={r.wa} target="_blank" rel="noopener noreferrer"><Icon name="chat" size={15} /> Ortu</a>
                  {r.userId && <button type="button" className="btn sm ghost-d" onClick={() => setReset(r)}><Icon name="key" size={15} /> Reset</button>}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
      {mounted && reset && <ResetModal row={reset} onClose={() => setReset(null)} />}
    </div>
  );
}
