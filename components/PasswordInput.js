"use client";
import { useState } from "react";
import Icon from "./Icon";

export default function PasswordInput({ name, placeholder = "••••••••", autoComplete, minLength, value, onChange, meter = false }) {
  const [show, setShow] = useState(false);
  const [caps, setCaps] = useState(false);
  const controlled = value !== undefined;
  const v = value ?? "";
  const score = meter ? [v.length >= 6, v.length >= 10, /[A-Z]/.test(v) && /[a-z]/.test(v), /\d/.test(v), /[^A-Za-z0-9]/.test(v)].filter(Boolean).length : 0;
  const lvl = score <= 1 ? ["Lemah", "red"] : score <= 3 ? ["Cukup", "amber"] : ["Kuat", "green"];
  return (
    <>
      <div className="field">
        <Icon name="lock" className="lead" />
        <input name={name} type={show ? "text" : "password"} placeholder={placeholder} autoComplete={autoComplete} minLength={minLength} required
          {...(controlled ? { value, onChange } : {})}
          onKeyUp={(e) => setCaps(e.getModifierState?.("CapsLock") ?? false)} onBlur={() => setCaps(false)} />
        <button type="button" className="eye" onClick={() => setShow((s) => !s)} aria-label={show ? "Sembunyikan password" : "Lihat password"}>
          <Icon name={show ? "eyeoff" : "eye"} size={17} />
        </button>
      </div>
      {caps && <small className="caps slide-in"><Icon name="alert" size={14} /> Caps Lock aktif</small>}
      {meter && v && (
        <div className={"meter " + lvl[1]}>
          <span>{[0, 1, 2, 3, 4].map((n) => <i key={n} className={n < score ? "on" : ""} />)}</span>
          <small>{lvl[0]}</small>
        </div>
      )}
    </>
  );
}
