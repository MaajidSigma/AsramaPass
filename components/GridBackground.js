"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// Latar mozaik kotak kecil yang interaktif dan nyaman dipandang, tanpa efek gelombang.
// - Kotak menyala di sekitar kursor lalu memudar pelan; makin cepat kursor digerakkan, makin lebar jejaknya.
// - Klik: percikan kotak kecil. Tekan dan tahan: cahaya membesar halus.
// - Mengisi form: halo lembut di sekitar kolom aktif. Ganti tema: kisi memudar masuk dengan warna baru.
// - Penghias: cahaya melayang pelan; siswa: tetesan cahaya jatuh; satpam dan panel biru login: bingkai pemindai yang berpindah-pindah.
// - Warna sorotan mengikuti peran: siswa biru, wali hijau, satpam amber. Login/daftar: tosca ke ungu.
// - variant="auth": satu kanvas untuk seluruh halaman login/daftar agar kotaknya menyatu. Tanpa variant: latar penuh layar dashboard.
const HUES = { siswa: [200, 252], wali: [148, 192], satpam: [24, 48] };
const CELL = 12, REACH = 130; // ukuran kotak dan jangkauan kursor (px CSS)

export default function GridBackground({ variant = "page" }) {
  const ref = useRef(null);
  const path = usePathname() || "";
  const auth = variant === "auth";
  const off = !auth && /^\/(login|register)?\/?$/.test(path);
  const role = path.split("/")[1];

  useEffect(() => {
    const cv = ref.current;
    if (off || !cv) return;
    const ctx = cv.getContext("2d");
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const [H0, H1] = (!auth && HUES[role]) || [172, 270];
    const heroEl = auth ? cv.parentElement.querySelector(".auth-hero") : null;
    if (!auth) document.body.classList.add("has-grid");

    // Semua hitungan memakai piksel perangkat supaya jarak antar kotak 1px tetap tajam.
    let d = 1, S = CELL, G = 1, R = REACH, w = 0, h = 0, cols = 0, rows = 0, hx = 0, hy = 0;
    let v, tg, base, lut = [[], []], raf = 0, lastT = 0, lastTw = 0, lastRet = 0, drops = [];
    let dark = document.documentElement.dataset.theme === "dark";
    let px = -1e4, py = -1e4, sx = -1e4, sy = -1e4, sp = 0, on = false, pressed = false, halo = 0, haloEl = null, focusEl = null;
    const sparks = [], locks = [];
    const inHero = (x, y) => x < hx && y < hy; // area panel biru (hanya di halaman login/daftar)

    // Light mode: kotak dasar samar, sorotan pekat.
    const pal = () => {
      const k = auth ? 0.8 : 1;
      return {
        hero: { f: "rgba(255,255,255,.055)", S: 92, L: 74, cap: 0.55 },
        page: dark ? { f: "rgba(148,163,184,.06)", S: 90, L: 64, cap: 0.42 * k } : { f: "rgba(37,99,235,.045)", S: 94, L: 47, cap: 0.72 * k },
      };
    };
    const mk = (p) => Array.from({ length: 16 }, (_, a) => Array.from({ length: 16 }, (_, b) =>
      `hsla(${Math.round(H0 + ((H1 - H0) * a) / 15)},${p.S}%,${p.L}%,${((b / 15) * p.cap).toFixed(3)})`));

    const paintBase = () => {
      if (!w) return;
      const P = pal(); lut = [mk(P.hero), mk(P.page)];
      base = document.createElement("canvas"); base.width = w; base.height = h;
      const b = base.getContext("2d"), T = S - G;
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const x = i * S, y = j * S;
        b.fillStyle = (inHero(x + S / 2, y + S / 2) ? P.hero : P.page).f;
        b.globalAlpha = 0.55 + 0.45 * (Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1);
        b.fillRect(x, y, T, T);
      }
    };
    const build = () => {
      const r = cv.getBoundingClientRect();
      d = Math.min(devicePixelRatio || 1, 1.5);
      w = cv.width = Math.round(r.width * d); h = cv.height = Math.round(r.height * d);
      S = Math.max(6, Math.round(CELL * d)); G = Math.max(1, Math.round(d)); R = REACH * d;
      cols = Math.ceil(w / S); rows = Math.ceil(h / S);
      v = new Float32Array(cols * rows); tg = new Float32Array(cols * rows);
      drops = !auth && role === "siswa" ? Array.from({ length: Math.ceil(cols / 9) }, () => ({ c: (Math.random() * cols) | 0, y: Math.random() * rows, s: 5 + Math.random() * 9, l: 8 + ((Math.random() * 10) | 0) })) : [];
      if (heroEl) { const q = heroEl.getBoundingClientRect(); hx = (q.right - r.left) * d; hy = (q.bottom - r.top) * d; }
      paintBase();
    };

    // Cahaya lembut berbentuk lingkaran di sekitar titik (x, y); dipakai kursor, percikan, dan cahaya melayang.
    const glow = (x, y, r, a) => {
      const i0 = Math.max(0, Math.floor((x - r) / S)), i1 = Math.min(cols - 1, Math.floor((x + r) / S));
      const j0 = Math.max(0, Math.floor((y - r) / S)), j1 = Math.min(rows - 1, Math.floor((y + r) / S));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const q = 1 - Math.hypot((i + 0.5) * S - x, (j + 0.5) * S - y) / r;
        if (q > 0) { const k = j * cols + i, val = q * q * a; if (val > tg[k]) tg[k] = val; }
      }
    };
    const spark = (x, y, o) => { if (!calm) sparks.push({ x, y, t: performance.now(), v: 0.8, b: S * 0.7, life: 900, ...o }); };

    const move = (e) => {
      const r = cv.getBoundingClientRect();
      px = (e.clientX - r.left) * d; py = (e.clientY - r.top) * d;
      on = px > -R && py > -R && px < w + R && py < h + R;
      if (on && sx < -9e3) { sx = px; sy = py; }
    };
    const press = (e) => { // percikan kotak kecil di sekitar kursor
      move(e);
      if (!on) return;
      pressed = true;
      for (let n = 0; n < 9; n++) { const a = Math.random() * 6.283, r = Math.random() * S * 4; spark(px + Math.cos(a) * r, py + Math.sin(a) * r, { v: 0.55 + Math.random() * 0.35, b: S * 0.6, life: 500 + Math.random() * 600, t: performance.now() + Math.random() * 120 }); }
    };
    const release = () => { pressed = false; };
    const leave = () => { on = false; pressed = false; };
    const focus = (e) => { const el = e.target; if (el.matches && el.matches("input,textarea,select")) haloEl = focusEl = el; };
    const blur = () => { focusEl = null; };
    const typed = (e) => { if (e.target === focusEl) halo = Math.min(1.35, halo + 0.14); }; // halo "bernapas" saat mengetik

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      if (!base) return;
      const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
      if (on) { const dx = px - sx, dy = py - sy; sp += (Math.min(1, Math.hypot(dx, dy) / (60 * d)) - sp) * 0.15; sx += dx * 0.35; sy += dy * 0.35; } else sp *= 0.92;
      tg.fill(0);
      if (on) glow(sx, sy, R * (0.85 + 0.5 * sp + (pressed ? 0.25 : 0)), 0.6 + 0.4 * sp + (pressed ? 0.3 : 0));
      for (let n = sparks.length - 1; n >= 0; n--) {
        const p = sparks[n], age = now - p.t;
        if (age > p.life) { sparks.splice(n, 1); continue; }
        if (age >= 0) glow(p.x, p.y, p.b * 1.6, (1 - age / p.life) * p.v);
      }
      halo += ((focusEl ? 1 : 0) - halo) * 0.08;
      if (!focusEl && halo < 0.02) haloEl = null;
      if (haloEl && !calm) { // halo lembut di sekitar kolom form yang aktif
        const c = cv.getBoundingClientRect(), q = haloEl.getBoundingClientRect(), pad = S * 5;
        const x0 = (q.left - c.left) * d, x1 = (q.right - c.left) * d, y0 = (q.top - c.top) * d, y1 = (q.bottom - c.top) * d;
        const i0 = Math.max(0, Math.floor((x0 - pad) / S)), i1 = Math.min(cols - 1, Math.floor((x1 + pad) / S));
        const j0 = Math.max(0, Math.floor((y0 - pad) / S)), j1 = Math.min(rows - 1, Math.floor((y1 + pad) / S));
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
          const cx = (i + 0.5) * S, cy = (j + 0.5) * S, u = 1 - Math.hypot(Math.max(x0 - cx, 0, cx - x1), Math.max(y0 - cy, 0, cy - y1)) / pad;
          if (u > 0) { const k = j * cols + i, val = u * u * 0.32 * halo; if (val > tg[k]) tg[k] = val; }
        }
      }
      if (!calm) {
        const n = auth ? 3 : role === "wali" ? 4 : 2, amp = dark || auth ? 0.2 : 0.12; // cahaya yang melayang pelan
        for (let m = 0; m < n; m++) glow(w * (0.5 + 0.42 * Math.sin(now * (0.00011 + m * 0.00004) + m * 2.1)), h * (0.5 + 0.4 * Math.cos(now * (0.00009 + m * 0.00005) + m * 1.3)), S * 7, amp);
        if (now - lastTw > (auth ? 130 : 700)) { lastTw = now; spark(Math.random() * (auth && hx ? hx : w), Math.random() * (auth && hy ? hy : h), { v: auth ? 0.75 : 0.5, b: S * 0.8, life: auth ? 1100 : 1500 }); } // kotak berkelip
        for (const p of drops) { // siswa: tetesan cahaya yang jatuh
          p.y += p.s * dt;
          if (p.y - p.l > rows) { p.y = -1; p.c = (Math.random() * cols) | 0; }
          for (let m = 0; m < p.l; m++) { const j = (p.y | 0) - m; if (j >= 0 && j < rows) { const q = 1 - m / p.l, k = j * cols + p.c; if (q * q * 0.6 > tg[k]) tg[k] = q * q * 0.6; } }
        }
        if ((auth || role === "satpam") && now - lastRet > (auth ? 2600 : 1900)) { // bingkai pemindai berpindah tempat
          lastRet = now;
          const r = 2 + ((Math.random() * 2) | 0), cw = auth && hx ? hx : w, ch = auth && hy ? hy : h;
          locks.push({ i: r + 1 + ((Math.random() * Math.max(1, cw / S - 2 * r - 2)) | 0), j: r + 1 + ((Math.random() * Math.max(1, ch / S - 2 * r - 2)) | 0), r, t: now, life: 2000 });
        }
      }
      for (let n = locks.length - 1; n >= 0; n--) {
        const L = locks[n], age = now - L.t;
        if (age > L.life) { locks.splice(n, 1); continue; }
        const f = Math.sin((Math.PI * age) / L.life); // masuk lalu keluar dengan halus
        for (let dj = -L.r; dj <= L.r; dj++) for (let di = -L.r; di <= L.r; di++) {
          const ci = L.i + di, cj = L.j + dj;
          if (ci < 0 || cj < 0 || ci >= cols || cj >= rows) continue;
          const ex = Math.abs(di) === L.r, ey = Math.abs(dj) === L.r, val = (ex && ey ? 0.62 : ex || ey ? 0.3 : 0.04) * f, k = cj * cols + ci;
          if (val > tg[k]) tg[k] = val;
        }
      }
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(base, 0, 0);
      if (on) { // cahaya lembut tepat di bawah kursor
        const hero = inHero(sx, sy), L = hero ? 74 : dark ? 64 : 50, a = (hero ? 0.15 : dark ? 0.09 : 0.17) * (0.6 + 0.4 * sp);
        const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, R * 1.6);
        g.addColorStop(0, `hsla(210,90%,${L}%,${a})`); g.addColorStop(1, `hsla(210,90%,${L}%,0)`);
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      }
      const T = S - G, drift = now * 0.004;
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const k = j * cols + i; let t = tg[k];
        if (t > 1) t = 1;
        const a = (v[k] += (t - v[k]) * (calm ? 1 : t > v[k] ? 0.4 : 0.045)); // naik cepat, turun pelan
        const b = (a * 15 + 0.5) | 0;
        if (!b) continue;
        const x = i * S, y = j * S;
        let hq = ((i - j) * 0.9 + drift) % 32; if (hq < 0) hq += 32; // warna bergeser mulus mengikuti posisi dan waktu
        ctx.fillStyle = lut[inHero(x + S / 2, y + S / 2) ? 0 : 1][(hq < 16 ? hq : 31 - hq) | 0][b];
        ctx.fillRect(x, y, T, T);
      }
    };

    const mo = new MutationObserver(() => { // ganti tema: kisi memudar masuk dengan warna baru
      dark = document.documentElement.dataset.theme === "dark"; paintBase();
      if (!calm) cv.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: "ease-out" });
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const ro = new ResizeObserver(build);
    ro.observe(cv); if (heroEl) ro.observe(heroEl);
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerdown", press, { passive: true });
    addEventListener("pointerup", release); addEventListener("pointercancel", release);
    document.addEventListener("focusin", focus); document.addEventListener("focusout", blur); document.addEventListener("input", typed);
    document.documentElement.addEventListener("pointerleave", leave);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf); mo.disconnect(); ro.disconnect();
      removeEventListener("pointermove", move); removeEventListener("pointerdown", press);
      removeEventListener("pointerup", release); removeEventListener("pointercancel", release);
      document.removeEventListener("focusin", focus); document.removeEventListener("focusout", blur); document.removeEventListener("input", typed);
      document.documentElement.removeEventListener("pointerleave", leave);
      if (!auth) document.body.classList.remove("has-grid");
    };
  }, [off, auth, role]);

  if (off) return null;
  const el = <canvas ref={ref} className={"gridbg" + (auth ? " gridbg-auth" : "")} aria-hidden="true" />;
  return auth ? el : <><div className="aurora" data-role={role} aria-hidden="true"><i /><i /><i /><i /></div>{el}</>;
}
