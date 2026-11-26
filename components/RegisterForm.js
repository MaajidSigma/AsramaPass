"use client";
import Link from "next/link";
import { useState } from "react";
import { useFormState } from "react-dom";
import { registerAction } from "@/app/actions";
import RoleTabs from "./RoleTabs";
import PasswordInput from "./PasswordInput";
import SubmitButton from "./SubmitButton";
import Icon from "./Icon";

const LABEL = { SISWA: "Siswa", WALI: "Wali Asrama", SATPAM: "Satpam" };

export default function RegisterForm() {
  const [role, setRole] = useState("SISWA");
  const [state, action] = useFormState(registerAction, null);
  const [pw, setPw] = useState("");
  const siswa = role === "SISWA";

  return (
    <form action={action} className="auth-card">
      <h1>Mendaftarkan akun?</h1>
      <p className="muted">Data dasarmu sudah diisi sekolah. Kamu hanya membuat password.</p>

      <span className="lbl">Daftar sebagai</span>
      <RoleTabs value={role} onChange={setRole} />
      <input type="hidden" name="role" value={role} />

      <div className="swap" key={role}>
        {siswa ? (
          <>
            <label>Nama lengkap
              <div className="field"><Icon name="user" className="lead" /><input name="fullName" placeholder="Sesuai data sekolah" required /></div>
            </label>
            <label>NIS
              <div className="field"><Icon name="id" className="lead" /><input name="nis" inputMode="numeric" placeholder="Contoh: 22231001" required /></div>
            </label>
            <label>Password baru
              <PasswordInput name="password" autoComplete="new-password" minLength={6} value={pw} onChange={(e) => setPw(e.target.value)} meter />
            </label>
            <label>Konfirmasi password
              <PasswordInput name="confirm" autoComplete="new-password" minLength={6} />
            </label>
          </>
        ) : (
          <p className="info"><Icon name="info" size={16} /> Akun {LABEL[role]} dibuat oleh admin sekolah, jadi tidak perlu mendaftar. Silakan langsung masuk.</p>
        )}
      </div>

      {state?.error && <p className="error shake" key={state.error}>{state.error}</p>}
      {siswa ? (
        <SubmitButton className="btn primary block lg">Daftar sebagai Siswa <Icon name="arrow" /></SubmitButton>
      ) : (
        <Link href="/login" className="btn primary block lg">Ke halaman masuk <Icon name="arrow" /></Link>
      )}
      <p className="center muted small">Sudah punya akun? <Link href="/login">Masuk</Link></p>
    </form>
  );
}
