"use client";
import { useEffect, useRef } from "react";

// Ledakan konfeti sekali per izin (dicatat di sessionStorage).
export default function Confetti({ id }) {
  const ref = useRef(null);
  useEffect(() => {
    const key = "ap-confetti-" + id;
    if (sessionStorage.getItem(key) || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    sessionStorage.setItem(key, "1");
    const c = ref.current;
    const ctx = c.getContext("2d");
    const W = (c.width = window.innerWidth);
    const H = (c.height = window.innerHeight);
    const colors = ["#2563EB", "#10B981", "#F59E0B", "#F43F5E", "#8B5CF6", "#38BDF8"];
    const parts = Array.from({ length: 130 }, () => ({
      x: W / 2 + (Math.random() - 0.5) * 120, y: H * 0.35,
      vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 13 - 4,
      s: Math.random() * 7 + 4, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
      c: colors[Math.floor(Math.random() * colors.length)],
    }));
    let raf;
    const t0 = performance.now();
    const tick = (t) => {
      ctx.clearRect(0, 0, W, H);
      parts.forEach((p) => {
        p.vy += 0.32; p.x += p.vx; p.y += p.vy; p.vx *= 0.99; p.r += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
        ctx.globalAlpha = Math.max(0, 1 - (t - t0) / 2600);
        ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore();
      });
      if (t - t0 < 2600) raf = requestAnimationFrame(tick); else ctx.clearRect(0, 0, W, H);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [id]);
  return <canvas ref={ref} className="confetti" />;
}
