"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { toggleTheme } from "@/lib/theme";
import Icon from "./Icon";

export default function CommandPalette({ items }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [q, setQ] = useState("");
  const [i, setI] = useState(0);
  const inp = useRef(null);

  const all = [...items, { label: "Ganti tema terang / gelap", icon: "moon", action: "theme", hint: "Tampilan" }];
  const list = all.filter((x) => x.label.toLowerCase().includes(q.toLowerCase()));

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    const k = (e) => {
      const typing = /input|textarea|select/i.test(e.target?.tagName || "");
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen((o) => !o); }
      else if (e.key === "/" && !typing) { e.preventDefault(); setOpen(true); }
      else if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, []);
  useEffect(() => {
    if (open) { setQ(""); setI(0); setTimeout(() => inp.current?.focus(), 30); }
  }, [open]);

  function run(it) {
    setOpen(false);
    if (it.action === "theme") toggleTheme();
    else if (it.href.startsWith("/api")) window.location.assign(it.href);
    else router.push(it.href);
  }
  function onKey(e) {
    if (e.key === "ArrowDown") { e.preventDefault(); setI((x) => Math.min(list.length - 1, x + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setI((x) => Math.max(0, x - 1)); }
    else if (e.key === "Enter" && list[i]) { e.preventDefault(); run(list[i]); }
  }

  return (
    <>
      <button type="button" className="kbd-btn" onClick={() => setOpen(true)} aria-label="Buka pencarian cepat">
        <Icon name="search" size={15} /><span>Cari</span><kbd>Ctrl K</kbd>
      </button>
      {mounted && open && createPortal(
        <div className="modal-back top" onClick={() => setOpen(false)}>
          <div className="palette" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Pencarian cepat">
            <div className="pal-in"><Icon name="search" /><input ref={inp} value={q} onChange={(e) => { setQ(e.target.value); setI(0); }} onKeyDown={onKey} placeholder="Ketik untuk pindah halaman..." /><kbd>Esc</kbd></div>
            <ul>
              {list.length === 0 && <li className="pal-empty">Tidak ada hasil.</li>}
              {list.map((it, n) => (
                <li key={it.label}>
                  <button type="button" className={n === i ? "on" : ""} onMouseEnter={() => setI(n)} onClick={() => run(it)}>
                    <span className="pal-ico"><Icon name={it.icon} size={17} /></span>{it.label}<small>{it.hint}</small>
                  </button>
                </li>
              ))}
            </ul>
            <p className="pal-foot"><kbd>↑</kbd><kbd>↓</kbd> pilih <kbd>Enter</kbd> buka</p>
          </div>
        </div>, document.body)}
    </>
  );
}
