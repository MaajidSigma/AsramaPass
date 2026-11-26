"use client";
import Link from "next/link";
import { useState } from "react";
import { useFormState } from "react-dom";
import { loginAction } from "@/app/actions";
import RoleTabs from "./RoleTabs";
import PasswordInput from "./PasswordInput";
import SubmitButton from "./SubmitButton";
import Icon from "./Icon";

const LABEL = { SISWA: "Siswa", WALI: "Wali Asrama", SATPAM: "Satpam" };
const DEMO = { SISWA: ["22231001", "siswa123"], WALI: ["wali", "wali123"], SATPAM: ["satpam", "satpam123"] };
const showDemo = process.env.NEXT_PUBLIC_DEMO_LOGIN === "1";

export default function LoginForm({ registered }) {
  const [role, setRole] = useState("SISWA");
  const [help, setHelp] = useState(false);
  const [id, setId] = useState("");
  const [pw, setPw] = useState("");
  const [state, action] = useFormState(loginAction, null);
  const siswa = role === "SISWA";

  function pick(r) { setRole(r); setId(""); setPw(""); }
  function demo() { setId(DEMO[role][0]); setPw(DEMO[role][1]); }

  return (
    <form action={action} className="auth-card">
      <h1>Selamat datang kembali</h1>
      <p className="muted">Masuk untuk mengajukan dan memantau izin asrama.</p>
      {registered && <p className="success slide-in"><Icon name="check" size={16} /> Akun berhasil dibuat. Silakan masuk.</p>}

      <span className="lbl">Masuk sebagai</span>
      <RoleTabs value={role} onChange={pick} />
      <input type="hidden" name="role" value={role} />

      <div className="swap" key={role}>
        <label>{siswa ? "NIS" : "ID Pengguna"}
          <div className="field">
            <Icon name={siswa ? "id" : "user"} className="lead" />
            <input name="loginId" value={id} onChange={(e) => setId(e.target.value)} autoComplete="username" placeholder={siswa ? "Contoh: 22231001" : role === "WALI" ? "Contoh: wali" : "Contoh: satpam"} required />
          </div>
        </label>
      </div>
      <label>Password
        <PasswordInput name="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} />
      </label>

      <div className="between">
        <label className="check"><input type="checkbox" name="remember" /> Ingat saya</label>
        <button type="button" className="link" onClick={() => setHelp((h) => !h)}>Lupa password?</button>
      </div>
      {help && <p className="info slide-in"><Icon name="info" size={16} /> Hubungi wali asrama, nanti kamu dibuatkan password sementara.</p>}

      {state?.error && <p className="error shake" key={state.error}><Icon name="alert" size={16} /> {state.error}</p>}
      <SubmitButton className="btn primary block lg">Masuk sebagai {LABEL[role]} <Icon name="arrow" /></SubmitButton>
      {showDemo && (
        <button type="button" className="demo-btn" onClick={demo}><Icon name="sparkle" size={15} /> Isi akun demo {LABEL[role]}</button>
      )}
      <p className="center muted small">Siswa baru? <Link href="/register">Buat akun dengan NIS</Link></p>
    </form>
  );
}
