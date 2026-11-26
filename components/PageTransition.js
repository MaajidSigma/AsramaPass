"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

// Pembungkus konten halaman di dalam satu area (siswa/wali/satpam). Dipasang lewat template.js, jadi dibuat ulang
// setiap pindah halaman, sementara sidebar/header tetap. Perpindahan antar-area ditangani template induk (app/template.js).
let prev = null; // path halaman sebelumnya (hanya hidup di browser)

export default function PageTransition({ children }) {
  const path = usePathname();
  // Diputuskan sekali per instance (bukan tiap render), supaya animasi tidak terpotong saat ada render ulang.
  const [vars] = useState(() => {
    if (typeof window === "undefined" || prev === null || prev === path) return null;
    if (prev.split("/")[1] !== path.split("/")[1] || matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
    const ds = document.documentElement.dataset;
    return { "--tx": ds.navTx || "0px", "--ty": ds.navTy || "22px" };
  });
  useEffect(() => { prev = path; }, [path]);
  return <div className={vars ? "pt pt-in" : "pt"} style={vars || undefined}>{children}</div>;
}
