"use client";
import { useEffect } from "react";

// Cahaya lembut di titik tekan pada tombol (.btn, .tile), tanpa riak yang melebar.
export default function Ripple() {
  useEffect(() => {
    const onClick = (e) => {
      const el = e.target.closest?.(".btn, .tile");
      if (!el || el.disabled) return;
      const r = el.getBoundingClientRect();
      const size = Math.max(r.width, r.height) * 1.6;
      const s = document.createElement("span");
      s.className = "ripple";
      s.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
      el.appendChild(s);
      setTimeout(() => s.remove(), 650);
    };
    document.addEventListener("pointerdown", onClick);
    return () => document.removeEventListener("pointerdown", onClick);
  }, []);
  return null;
}
