"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { beginLeave, endLeave, placeIndicators, setBar, backDir } from "@/lib/pageMotion";

// Memasang animasi perpindahan halaman: bar progres, konten lama memudar saat menu diklik, dan indikator menu yang meluncur.
export default function NavFX() {
  const path = usePathname();
  const bar = useRef(null);
  useEffect(() => {
    setBar(bar.current);
    let raf = 0;
    const again = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => placeIndicators(false)); };
    addEventListener("click", beginLeave);
    addEventListener("popstate", backDir);
    addEventListener("resize", again);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(again);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("click", beginLeave); removeEventListener("popstate", backDir); removeEventListener("resize", again);
    };
  }, []);
  useEffect(() => { endLeave(); placeIndicators(true); }, [path]);
  return <div ref={bar} className="nav-bar" aria-hidden="true" />;
}
