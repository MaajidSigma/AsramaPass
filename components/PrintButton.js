"use client";
import Icon from "./Icon";

export default function PrintButton({ label = "Cetak / simpan PDF" }) {
  return (
    <button type="button" className="btn ghost-d" onClick={() => window.print()}>
      <Icon name="printer" size={16} /> {label}
    </button>
  );
}
