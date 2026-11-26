"use client";
import { useEffect, useRef } from "react";

// Efek interaktif global: sorotan cahaya di kartu yang mengikuti kursor, kemiringan 3D halus
// pada kartu statistik/menu/tiket, dan bar progres scroll di bagian atas layar.
const SPOT = ".card,.stat,.tile,.req,.table-card,.hero-card,.scan-card,.ticket";
const TILT = ".stat,.tile,.ticket";

export default function FX() {
  const bar = useRef(null);
  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cur = null;
    const rest = (el) => { if (el) el.style.transform = ""; };
    const move = (e) => {
      const el = e.target.closest ? e.target.closest(SPOT) : null;
      if (cur && cur !== el) rest(cur);
      cur = el;
      if (!el) return;
      const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      el.style.setProperty("--mx", x + "px"); el.style.setProperty("--my", y + "px");
      if (!calm && e.pointerType === "mouse" && el.matches(TILT))
        el.style.transform = `perspective(800px) rotateX(${((0.5 - y / r.height) * 8).toFixed(2)}deg) rotateY(${((x / r.width - 0.5) * 10).toFixed(2)}deg) translateY(-3px)`;
    };
    const leave = () => { rest(cur); cur = null; };
    const scroll = () => {
      const m = document.documentElement.scrollHeight - innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${m > 0 ? Math.min(1, scrollY / m) : 0})`;
    };
    document.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    addEventListener("scroll", scroll, { passive: true });
    scroll();
    return () => {
      document.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      removeEventListener("scroll", scroll);
    };
  }, []);
  return <div ref={bar} className="fx-progress" aria-hidden="true" />;
}
