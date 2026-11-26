"use client";
import { useState } from "react";
import { useFormState } from "react-dom";
import { changePasswordAction } from "@/app/actions";
import PasswordInput from "./PasswordInput";
import SubmitButton from "./SubmitButton";
import Icon from "./Icon";

export default function AccountForm() {
  const [state, action] = useFormState(changePasswordAction, null);
  const [next, setNext] = useState("");
  return (
    <form action={action} className="card form" key={state?.ok ? "done" : "form"}>
      <h2>Ganti password</h2>
      <label>Password saat ini<PasswordInput name="current" autoComplete="current-password" /></label>
      <label>Password baru<PasswordInput name="next" autoComplete="new-password" minLength={6} value={next} onChange={(e) => setNext(e.target.value)} meter /></label>
      <label>Konfirmasi password baru<PasswordInput name="confirm" autoComplete="new-password" minLength={6} /></label>
      {state?.error && <p className="error shake" key={state.error}><Icon name="alert" size={16} /> {state.error}</p>}
      {state?.ok && <p className="success slide-in"><Icon name="check" size={16} /> {state.ok}</p>}
      <SubmitButton>Simpan password</SubmitButton>
    </form>
  );
}
