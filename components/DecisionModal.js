"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { decideAction } from "@/app/actions";
import SubmitButton from "./SubmitButton";
import Icon from "./Icon";

export default function DecisionModal({ permitId, mode, studentName, defaultReturn = "", label, className }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!open) return;
    const k = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [open]);

  const approve = mode === "APPROVE";
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        <Icon name={approve ? "check" : "x"} size={16} /> {label}
      </button>
      {mounted && open && createPortal(
        <div className="modal-back" onClick={() => setOpen(false)}>
          <form action={decideAction} className="modal" onClick={(e) => e.stopPropagation()}>
            <span className={"big-ico sm " + (approve ? "green" : "red")}><Icon name={approve ? "check" : "x"} size={22} /></span>
            <h2>{approve ? "Setujui izin" : "Tolak izin"}</h2>
            <p className="muted">{studentName}</p>
            <input type="hidden" name="permitId" value={permitId} />
            <input type="hidden" name="decision" value={mode} />
            <label>Catatan untuk siswa
              <textarea name="note" rows={3} defaultValue={approve ? "Silakan" : ""} placeholder={approve ? "" : "Alasan penolakan"} />
            </label>
            {approve && (
              <label>Harus kembali ke asrama (WIB)
                <input type="datetime-local" name="expectedReturn" defaultValue={defaultReturn} required />
              </label>
            )}
            <div className="actions end">
              <button type="button" className="btn ghost-d" onClick={() => setOpen(false)}>Batal</button>
              <SubmitButton className={"btn " + (approve ? "green" : "red")}>{approve ? "Setujui izin" : "Tolak izin"}</SubmitButton>
            </div>
          </form>
        </div>,
        document.body
      )}
    </>
  );
}
